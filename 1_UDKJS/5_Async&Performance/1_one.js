// Run with: node 1_one.js
// Chapter 1 — Asynchrony: Now & Later
// (LIGHT READ: the event loop in depth is in 8_eight.js)

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ============================================================
   NOW vs LATER

   An async request returns IMMEDIATELY, before the data exists.
   So you can't "return" the data. You must give code that runs
   LATER, when the data arrives (a callback, or a promise).
   ============================================================ */

function fakeAjax(url, cb) {
    setTimeout(() => cb(`data from ${url}`), 10); // the response comes later
}

async function nowAndLater() {
    console.log("--- now vs later ---");
    let data;
    fakeAjax("/users", (res) => {
        data = res;
    });
    console.log(data); // undefined -> the request hasn't finished yet

    fakeAjax("/users", (res) => {
        console.log(res); // data from /users -> runs LATER, when it's ready
    });
    await wait(20);
}

/* ============================================================
   JS vs THE ENVIRONMENT

   The JS engine itself only runs code, one piece at a time.
   The ENVIRONMENT (browser or Node) provides the async parts:
   timers, network, DOM events (the "web APIs").

   setTimeout(cb, 1000) does NOT put cb in a queue right away.
   1. JS asks the environment to start a timer, and keeps going
   2. when the timer ends, the ENVIRONMENT puts cb in the task queue
   3. the EVENT LOOP moves cb to the call stack when the stack is empty

   The event loop is NOT a queue. It's the loop that waits for the
   call stack to be empty, then takes the next callback from the
   queues. Full algorithm (micro vs macrotasks): 8_eight.js.

   WATCH OUT: setTimeout's delay is a MINIMUM, not an exact time.
   If the stack is busy, the callback waits longer.
   ============================================================ */

async function delayIsMinimum() {
    console.log("--- the delay is a minimum ---");
    const start = Date.now();
    setTimeout(() => {
        console.log("timer ran after >= 50ms:", Date.now() - start >= 50); // true
    }, 0);
    while (Date.now() - start < 50) {} // block the stack for 50ms
    console.log("sync code done first"); // printed BEFORE the timer
    await wait(10);
}

/* ============================================================
   ASYNC vs PARALLEL (concurrency)

   - parallel: things run at the SAME instant (multiple threads/cores)
   - async: the gap between NOW and LATER
   - concurrency: several tasks make progress during the same PERIOD,
     but on one thread they take turns (like a chef cooking several
     dishes: one action at a time, switching between them)

   JS is single-threaded: two callbacks never run at the same time.
   Each callback runs to completion before the next one starts.
   (Real parallelism in the browser = Web Workers, see 8_eight.js §8)
   ============================================================ */

async function concurrency() {
    console.log("--- concurrency: tasks interleave, never overlap ---");
    const log = [];
    async function task(name) {
        for (let i = 1; i <= 2; i++) {
            log.push(`${name}${i}`);
            await wait(5); // give the other task a turn
        }
    }
    await Promise.all([task("A"), task("B")]);
    console.log(log.join(" ")); // A1 B1 A2 B2
}

/* ============================================================
   COOPERATIVE CONCURRENCY (chunking)

   A long synchronous job (e.g. 1 million items) freezes the UI,
   because nothing else can run until it finishes.
   The fix: split it into chunks and give control back between them.

   WATCH OUT: one setTimeout(() => processAll(), 0) does NOT help.
   It only delays the freeze. Each CHUNK must be its own task.
   The correct version is in 8_eight.js §7.
   ============================================================ */

(async () => {
    await nowAndLater();
    await delayIsMinimum();
    await concurrency();
})();
