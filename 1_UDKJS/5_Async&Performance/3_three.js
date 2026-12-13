// Run with: node 3_three.js
// Chapter 3 — Promises (part 2: chaining, resolve vs reject, error handling)

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ============================================================
   CHAINING

   Every .then() returns a NEW promise.
   - return a value   -> the next .then gets that value
   - return a promise -> the next .then WAITS for it, then gets its value
   - return nothing   -> the next .then gets undefined

   This is how promises keep async steps in sequence
   (async/await is the same thing with nicer syntax).
   ============================================================ */

async function chaining() {
    console.log("--- chaining values ---");
    await Promise.resolve(21)
        .then((value) => {
            console.log(value); // 21
            return value * 2;
        })
        .then((value) => {
            console.log(value); // 42
        })
        .then((value) => {
            console.log(value); // undefined -> nothing was returned
        });

    console.log("--- returning a promise: the chain waits ---");
    const start = Date.now();
    await Promise.resolve(21)
        .then((value) => wait(30).then(() => value * 2))
        .then((value) => {
            console.log(value, "after >= 30ms:", Date.now() - start >= 30); // 42 after >= 30ms: true
        });
}


/* ============================================================
   resolve vs fulfill vs reject       [LOW PRIORITY for interviews]

   - reject(x): rejected with reason x. Never unwraps.
   - resolve(x): if x is a normal value -> fulfilled with x.
                 if x is a promise -> ADOPTS its state
                 (so resolve(rejectedPromise) gives a REJECTED promise).
   So "resolved" doesn't always mean "fulfilled".

   Just know: resolve unwraps promises, reject doesn't.
   ============================================================ */

async function resolveVsReject() {
    console.log("--- resolve adopts, reject doesn't unwrap ---");
    const a = new Promise((resolve) => resolve(Promise.reject("inner error")));
    await a.catch((reason) => console.log(reason)); // inner error -> adopted

    const inner = Promise.resolve("x");
    const b = new Promise((_, reject) => reject(inner));
    await b.catch((reason) => console.log(reason instanceof Promise)); // true -> the promise object itself
}


/* ============================================================
   try / catch CAN'T CATCH ASYNC ERRORS (from callbacks)

   The callback runs LATER, after the try block has already finished.
   So the error escapes.

   Old fix: error-first callbacks -> cb(err, data). It works, but many
   steps turn into callback hell.

   Promises fix it: the error becomes a rejection you can .catch.
   async/await fixes it too: await turns a rejection back into a
   throw, so try/catch works again (see 10_ten.js §2).
   ============================================================ */

function tryCatchMisses() {
    console.log("--- try/catch misses async errors ---");
    try {
        setTimeout(() => {
            // throw new Error("late") here would CRASH the process,
            // because the try block below already finished.
        }, 0);
        console.log("try block finished before the callback runs");
    } catch (err) {
        console.log("never runs");
    }
}


/* ============================================================
   .then(onFulfilled, onRejected)  vs  .then(onFulfilled).catch(...)

   onRejected only handles a rejection of the promise BEFORE it.
   It does NOT catch an error thrown by the onFulfilled next to it.
   A .catch at the end catches both.

   WATCH OUT: prefer .then(...).catch(...).
   ============================================================ */

async function siblingHandler() {
    console.log("--- the sibling onRejected misses it ---");
    await Promise.resolve(42)
        .then(
            (value) => value.toLowerCase(), // throws a TypeError
            () => console.log("never runs") // only for errors from the promise before
        )
        .catch((err) => console.log("caught by .catch:", err.constructor.name)); // caught by .catch: TypeError
}

/*
   Where errors go:
   - error inside the executor     -> that promise is rejected
   - error inside a .then callback -> the NEXT promise is rejected
   - invalid use (new Promise() with no executor, new Promise.reject())
                                   -> TypeError thrown synchronously
*/

(async () => {
    await chaining();
    await resolveVsReject();
    tryCatchMisses();
    await wait(10);
    await siblingHandler();
})();
