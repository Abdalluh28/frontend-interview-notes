// Run with: node 9_nine.js
// Promise combinators + polyfills: all, allSettled, race   [MUST KNOW]
// (written during interview prep, Nov 2026)

/*

------------------------------------------------------------
1. the four combinators at a glance
------------------------------------------------------------
all of them take an array (iterable) of promises/values
and return ONE new promise.

Promise.all(arr)
    resolves: when ALL fulfill -> array of values (input order)
    rejects:  as soon as ANY rejects -> with that reason (fail fast)

Promise.allSettled(arr)
    resolves: when ALL settle (fulfill or reject) -> array of
              { status: "fulfilled", value } or
              { status: "rejected", reason }
    rejects:  never

Promise.race(arr)
    settles like the FIRST one that settles (fulfill or reject)

Promise.any(arr)
    resolves: with the FIRST one that fulfills
    rejects:  only if ALL reject -> AggregateError

when to use what:
    all        -> you need every result, one failure = whole thing failed
                  (e.g. load user + settings + permissions before rendering)
    allSettled -> you want every outcome, failures are ok
                  (e.g. send 10 notifications, report which ones failed)
    race       -> timeouts (race the request against a timer)
    any        -> first successful source (e.g. multiple mirrors/CDNs)

------------------------------------------------------------
2. how to think about building Promise.all
------------------------------------------------------------
1. what does it return? a promise -> return new Promise((resolve, reject) => ...)
2. when do we resolve? when ALL fulfilled -> we need a COUNTER
3. how to keep order? results finish in random order
   -> store by INDEX: results[index] = value (never push)
4. when do we reject? on the first rejection -> pass reject directly.
   a promise settles only once, so later resolve/reject calls are ignored.
5. non-promise values? wrap everything: Promise.resolve(item)
   (turns 1 into a resolved promise, leaves real promises as they are)
6. empty array? no .then will ever run, the counter never finishes
   -> resolve([]) up front, or the promise hangs forever

*/

function promiseAll(promises) {
    return new Promise((resolve, reject) => {
        const results = new Array(promises.length);
        let completed = 0;

        if (promises.length === 0) {
            resolve([]);
            return;
        }

        promises.forEach((item, index) => {
            Promise.resolve(item).then((value) => {
                results[index] = value;
                completed++;
                if (completed === promises.length) {
                    resolve(results);
                }
            }, reject);
        });
    });
}

/*
complexity: O(n) time, O(n) space.
all promises run concurrently, because we attach handlers
to all of them before any one finishes.

------------------------------------------------------------
3. common traps (interviewers look for these)
------------------------------------------------------------
- using push -> results come in COMPLETION order, not input order

- checking results.length === promises.length instead of a counter
    const arr = [];
    arr[2] = "x";
    arr.length; // 3 !! (the array is sparse, but length jumps)
  so if the last promise finishes first, we resolve too early.

- forgetting the empty array -> the promise never settles

- using for...of with await:
    for (const p of promises) results.push(await p);
  gives the right values, but it is NOT fail fast:
  if promise 0 is slow and promise 1 rejects,
  we only find out after promise 0 finishes.

------------------------------------------------------------
4. Promise.allSettled
------------------------------------------------------------
two changes from Promise.all:
1. a rejection does NOT reject the outer promise,
   it is caught and recorded as { status: "rejected", reason }
2. because of that, EVERY input counts toward completion
   (fulfilled or rejected), and there is no reject at all

note: we store the rejection REASON (the error value), not a promise.

trick: the second .then runs after EITHER branch of the first .then,
so the counting logic is written once instead of duplicated.
(.finally(() => {...}) would also work here)
*/

const promiseAllSettled = (promises) => {
    return new Promise((resolve) => {
        const results = new Array(promises.length);
        let count = 0;

        if (promises.length === 0) {
            resolve([]);
            return;
        }

        promises.forEach((item, idx) => {
            Promise.resolve(item)
                .then(
                    (value) => {
                        results[idx] = { status: "fulfilled", value };
                    },
                    (reason) => {
                        results[idx] = { status: "rejected", reason };
                    },
                )
                .then(() => {
                    count++;
                    if (count === promises.length) {
                        resolve(results);
                    }
                });
        });
    });
};

/*
------------------------------------------------------------
5. Promise.race (the easy one)
------------------------------------------------------------
attach the same resolve/reject to every input.
the first one to settle wins; later calls are ignored,
because a promise settles only once.
empty array -> nothing ever calls resolve -> stays pending (same as native).
*/

const promiseRace = (promises) =>
    new Promise((resolve, reject) => {
        promises.forEach((item) => Promise.resolve(item).then(resolve, reject));
    });

/*
------------------------------------------------------------
6. quick test
------------------------------------------------------------
*/

const delay = (ms, value, fail = false) =>
    new Promise((res, rej) => setTimeout(() => (fail ? rej(value) : res(value)), ms));

promiseAll([delay(300, "a"), 2, delay(100, "c")])
    .then((r) => console.log("all:", r)); // all: [ 'a', 2, 'c' ]  (input order)

promiseAll([delay(300, "a"), delay(100, "boom", true)])
    .catch((e) => console.log("all rejected:", e)); // all rejected: boom  (after ~100ms)

promiseAll([]).then((r) => console.log("empty:", r)); // empty: []

promiseAllSettled([delay(200, "ok"), delay(100, "bad", true), 3])
    .then((r) => console.log("allSettled:", r));
// allSettled: [
//   { status: 'fulfilled', value: 'ok' },
//   { status: 'rejected', reason: 'bad' },
//   { status: 'fulfilled', value: 3 }
// ]

promiseRace([delay(50, "slow"), delay(10, "fast")])
    .then((r) => console.log("race:", r)); // race: fast
