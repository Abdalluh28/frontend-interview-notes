// Run with: node 6_six.js
// Promises again (javascript.info): allSettled, any, unhandled rejections, async/await

/*
   Book chapters 5-6 (Program Performance, Benchmarking & Tuning): [SKIP] not read. 
   The only interview-relevant part, Web Workers, is covered in 8_eight.js §8.
*/

const request = (url, ms, fail = false) =>
    new Promise((resolve, reject) =>
        setTimeout(() => (fail ? reject(new Error(`${url} failed`)) : resolve(`${url} ok`)), ms)
    );

/* ============================================================
   Promise.allSettled: wait for ALL, failures are ok

   Unlike Promise.all, it never rejects. It waits for every promise
   to settle and gives one object per input (in input order):
   { status: "fulfilled", value }  or  { status: "rejected", reason }

   Use it when you want every outcome, e.g. load 3 widgets and show
   the ones that worked.
   ============================================================ */

async function allSettled() {
    console.log("--- Promise.allSettled ---");
    const results = await Promise.allSettled([request("/a", 10), request("/b", 5, true)]);
    console.log(results[0]); // { status: 'fulfilled', value: '/a ok' }
    console.log(results[1].status, "|", results[1].reason.message); // rejected | /b failed
}


/* ============================================================
   Promise.any: the first SUCCESS wins

   Like race, but it ignores rejections. Rejects only if ALL reject,
   with an AggregateError: err.errors holds every reason.
   Use it for "the fastest working source" (mirrors, CDNs).
   ============================================================ */

async function any() {
    console.log("--- Promise.any ---");
    console.log(await Promise.any([request("/bad", 5, true), request("/ok", 10)])); // /ok ok

    try {
        await Promise.any([request("/x", 5, true), request("/y", 10, true)]);
    } catch (err) {
        console.log(err.constructor.name, err.errors.length); // AggregateError 2
    }
}


/* ============================================================
   UNHANDLED REJECTIONS

   A rejected promise with no handler = an unhandled rejection.
   The engine checks after the microtask queue is empty: any rejected
   promise still without a handler triggers the event.

   Browser (global safety net, e.g. send to error logging):
   window.addEventListener("unhandledrejection", (event) => {
       console.log("Unhandled:", event.reason);
   });

   Node: process.on("unhandledRejection", ...). Without it, Node
   crashes the process.
   ============================================================ */


/* ============================================================
   async / await

   async function:
   - ALWAYS returns a promise
   - return value -> fulfilled promise with that value
   - throw        -> rejected promise

   await:
   - only inside async functions (and at the top level of ES modules)
   - pauses the function until the promise settles
   - fulfilled -> gives the value; rejected -> THROWS the reason
     (so try/catch works with it)

   WATCH OUT: the code before the first await runs SYNCHRONOUSLY.
   The code after await is queued as a microtask (8_eight.js §3).
   ============================================================ */

async function asyncAwait() {
    console.log("--- async always returns a promise ---");
    async function one() {
        return 1; // same as return Promise.resolve(1)
    }
    console.log(one() instanceof Promise); // true
    console.log(await one()); // 1

    console.log("--- await throws on rejection ---");
    async function fails() {
        throw new Error("nope"); // same as return Promise.reject(new Error("nope"))
    }
    try {
        await fails();
    } catch (err) {
        console.log("caught:", err.message); // caught: nope
    }
}

(async () => {
    await allSettled();
    await any();
    await asyncAwait();
})();
