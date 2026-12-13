// Run with: node 4_four.js
// Chapter 3 — Promises (part 3: unhandled rejections, Promise.all, race, finally)
// (allSettled / any and the polyfills are in 9_nine.js)

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const request = (url, ms, fail = false) =>
    new Promise((resolve, reject) =>
        setTimeout(() => (fail ? reject(new Error(`${url} failed`)) : resolve(`${url} ok`)), ms)
    );

/* ============================================================
   THE PIT OF DESPAIR: unhandled rejections

   An error inside a .then with no .catch after it becomes a rejected
   promise that NOBODY observes.
   - browsers log "Uncaught (in promise)" in the console
   - Node crashes the process by default
   But your code never handles it.

   Promise.resolve(42).then((msg) => msg.toLowerCase());
   // ^ unhandled rejection (not run here, it would crash Node)

   Fix: end every chain with .catch().

   WATCH OUT: .catch returns a promise too. If the catch handler
   itself throws, that new error is unhandled again. Any chain can
   end with an unobserved rejection.
   ============================================================ */

async function endWithCatch() {
    console.log("--- always end with .catch ---");
    await Promise.resolve(42)
        .then((msg) => msg.toLowerCase())
        .catch((err) => console.log("handled:", err.constructor.name)); // handled: TypeError
}


/* ============================================================
   Promise.all: wait for ALL (a "gate")

   - input: an array (any iterable) of promises or plain values
   - output: ONE promise -> array of values in INPUT order
     (even if a later one finished first)
   - plain values are wrapped with Promise.resolve
   - FAIL FAST: rejects as soon as ONE rejects, with that reason
   - Promise.all([]) resolves immediately with []

   WATCH OUT
   - Promise.all does not START anything. The requests already started
     when you called request(). It only waits.
   - On a failure, the other requests keep running. Their results are
     just ignored (promises can't be cancelled).
   ============================================================ */

async function all() {
    console.log("--- Promise.all keeps input order ---");
    const values = await Promise.all([request("/a", 30), request("/b", 10), 3]);
    console.log(values); // [ '/a ok', '/b ok', 3 ]

    console.log("--- Promise.all fails fast ---");
    const start = Date.now();
    try {
        await Promise.all([request("/slow", 100), request("/bad", 10, true)]);
    } catch (err) {
        console.log(err.message, "| fast:", Date.now() - start < 100); // /bad failed | fast: true
    }

    console.log(await Promise.all([])); // []
    await wait(100); // let /slow finish quietly
}


/* ============================================================
   Promise.race: the FIRST to settle wins

   - settles like the first promise that settles, fulfilled OR rejected
   - returns a single value, not an array
   - Promise.race([]) stays pending forever

   Common use: a timeout. Race the request against a timer.
   WATCH OUT: the slow request keeps running, you only stop waiting.
   To really cancel a fetch, use AbortController (10_ten.js §6).
   ============================================================ */

function timeout(ms) {
    return new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));
}

async function race() {
    console.log("--- Promise.race ---");
    console.log(await Promise.race([request("/a", 30), request("/b", 10)])); // /b ok

    console.log("--- race as a timeout ---");
    try {
        await Promise.race([request("/slow", 100), timeout(20)]);
    } catch (err) {
        console.log(err.message); // timeout
    }
    await wait(100);
}


/* ============================================================
   finally: cleanup that runs either way

   - takes no arguments (it doesn't know if it was success or failure)
   - passes the original value / error through to the next handler
   - its return is ignored, unless it's a new error
   - common use: hide the loading spinner
   ============================================================ */

async function final() {
    console.log("--- finally ---");
    const value = await request("/a", 5).finally(() => console.log("cleanup")); // cleanup
    console.log(value); // /a ok -> passed through
}

(async () => {
    await endWithCatch();
    await all();
    await race();
    await final();
})();
