// Run with: node 2_two.js
// Chapter 3 — Promises (part 1: what a promise is, microtasks, errors)

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ============================================================
   WHY PROMISES: the 2 problems with callbacks

   1. Callback hell: nested callbacks, hard to follow the sequence.
   2. Inversion of control: you hand your continuation to someone
      else's code and TRUST it to call it once, at the right time,
      with the right arguments. It might call it twice, never, too
      early, or swallow an error.

   A promise flips it: "start the task and give ME something that
   tells me when you're done". You keep control.

   A promise is an object representing the future result of an
   async operation. It's in one of 3 states:
   - pending:   not finished yet
   - fulfilled: finished with a value
   - rejected:  failed with a reason
   fulfilled or rejected = "settled".
   ============================================================ */


/* ============================================================
   THE EXECUTOR RUNS SYNCHRONOUSLY

   new Promise(executor) calls the executor IMMEDIATELY.
   Only the .then / .catch / .finally callbacks are async.

   WATCH OUT
   - resolve() does NOT stop the executor: code after it still runs.
   - new Promise() with no executor -> TypeError, thrown synchronously.
   ============================================================ */

async function executorIsSync() {
    console.log("--- the executor is sync ---");
    console.log("A");
    new Promise((resolve) => {
        console.log("B");
        resolve();
        console.log("C"); // still runs
    }).then(() => console.log("D"));
    console.log("E");
    await wait(10);
    // A B C E D
}


/* ============================================================
   MICROTASKS vs MACROTASKS (the short version, full one: 8_eight.js)

   microtask queue (high priority): .then/.catch/.finally callbacks,
       the code after await, queueMicrotask
   macrotask queue: setTimeout, setInterval, DOM events

   Order: all sync code (the call stack) -> ALL microtasks -> ONE macrotask ->
          all microtasks again -> ...

   .then callbacks are ALWAYS async, even on an already-resolved promise.
   ============================================================ */

async function microVsMacro() {
    console.log("--- micro vs macro ---");
    console.log("1");
    setTimeout(() => console.log("2"));
    Promise.resolve()
        .then(() => {
            console.log("3");
            return Promise.resolve();
        })
        .then(() => {
            console.log("4");
        });
    console.log("5");
    await wait(10);
    // 1 5 3 4 2
}

async function nestedThen() {
    console.log("--- nested then ---");
    const p = Promise.resolve();
    p.then(() => {
        p.then(() => console.log("C")); // queued while the first callback runs
        console.log("A");
    });
    p.then(() => console.log("B")); // was queued before C
    await wait(10);
    // A B C
}


/* ============================================================
   A PROMISE SETTLES ONCE, WITH ONE VALUE

   - Only the FIRST resolve/reject counts. Later calls are ignored.
   - Once settled, it never changes (immutable). That's the big win
     over callbacks, which can be called many times.
   - resolve takes ONE value. Need more? Pass an object or array.
   ============================================================ */

async function settlesOnce() {
    console.log("--- settles once ---");
    const p = new Promise((resolve, reject) => {
        resolve(1);
        resolve(2);          // ignored
        reject("error");     // ignored
    });
    console.log(await p); // 1

    const login = new Promise((resolve) => resolve({ user: "abdo", token: "x1" }));
    console.log(await login); // { user: 'abdo', token: 'x1' }
}


/* ============================================================
   ERRORS BECOME REJECTIONS

   - An error thrown in the executor or in a .then callback becomes
     a REJECTION of that promise. It's not thrown to the outside.
   - Inside a .then callback (or an async function):
         throw err   ===   return Promise.reject(err)
   - .then() always returns a NEW promise. If the callback throws,
     the NEW promise is rejected. The original one stays fulfilled,
     because a settled promise never changes.
   - A missing handler is filled in automatically:
       missing onFulfilled -> passes the value forward
       missing onRejected  -> rethrows the error forward
     That's why an error skips the .then's and lands in the next .catch.

   WATCH OUT: "never swallowed" means it becomes a rejection. If no
   one handles it, it's an UNHANDLED rejection (see 4_four.js).
   ============================================================ */

async function errorsBecomeRejections() {
    console.log("--- errors become rejections ---");
    const p = Promise.resolve(42);
    const p2 = p.then((value) => {
        value.toLowerCase(); // TypeError: numbers have no toLowerCase
    });
    await p2.catch((err) => console.log(err.constructor.name)); // TypeError
    console.log(await p); // 42 -> p itself is still fulfilled

    console.log("--- errors skip the .then's ---");
    await Promise.reject(new Error("boom"))
        .then(() => console.log("skipped")) // no onRejected -> rethrown
        .then(() => console.log("skipped"))
        .catch((err) => console.log("caught:", err.message)); // caught: boom
}

(async () => {
    await executorIsSync();
    await microVsMacro();
    await nestedThen();
    await settlesOnce();
    await errorsBecomeRejections();
})();
