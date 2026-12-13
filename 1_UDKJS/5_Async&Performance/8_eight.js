// Run with: node 8_eight.js
// The event loop in depth: microtasks vs macrotasks   [MUST KNOW]
// (completes 1_one.js and 2_two.js)

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ============================================================
   1. THE PIECES

   call stack
       where sync code runs, one function at a time.
       JS is single-threaded: only one call stack.

   web APIs (the environment)
       setTimeout, fetch, DOM events... They run outside JS and put
       callbacks in a queue when they're ready.

   microtask queue (job queue)
       .then / .catch / .finally callbacks, the code after await,
       queueMicrotask(fn), MutationObserver callbacks.

   macrotask queue (task queue)
       setTimeout / setInterval callbacks, DOM events (click, input),
       MessageChannel / postMessage, I/O and network events.
       The main script itself runs as the first task.

   rendering
       style -> layout -> paint (about every 16ms on a 60Hz screen).
       requestAnimationFrame callbacks run right before the paint.
       Rendering is NOT in either queue. It's its own step.
   ============================================================ */


/* ============================================================
   2. THE EVENT LOOP (one iteration)

   1. take ONE task from the macrotask queue, run it until the
      call stack is empty
   2. run ALL microtasks until the queue is empty
      (including microtasks added while draining)
   3. if it's time to render: requestAnimationFrame callbacks,
      then style, layout, paint
   4. go back to 1

   Key rules:
   - sync code always finishes first
   - microtasks always run before the next macrotask
   - ONE macrotask per iteration, but ALL microtasks
   - the browser can only render BETWEEN macrotasks, never while
     draining microtasks. So microtasks can freeze the UI; macrotasks
     let the browser paint after each one.

   setTimeout(fn, 0) does not mean "run now". It means "queue fn as a
   macrotask as soon as possible". The delay is a MINIMUM. After about
   5 nested timeouts, browsers clamp it to at least 4ms.
   ============================================================ */


/* ============================================================
   3. async / await UNDER THE HOOD

   - the body of an async function runs SYNCHRONOUSLY until the
     first await
   - await pauses the function and returns control to the caller
   - the rest of the function is queued as a MICROTASK when the
     awaited value settles
   - await null / await 5 also pause (non-promises are wrapped
     with Promise.resolve)
   ============================================================ */


/* ============================================================
   4. EXAMPLE 1 (classic interview puzzle)
   ============================================================ */

async function example1() {
    console.log("--- example 1 ---");
    const out = [];
    out.push(1);
    setTimeout(() => out.push(2), 0);
    Promise.resolve().then(() => out.push(3));
    (async () => {
        out.push(4);
        await null;
        out.push(5);
    })();
    queueMicrotask(() => out.push(6));
    out.push(7);
    await wait(10);
    console.log(out.join(" ")); // 1 4 7 3 5 6 2
}

/*
   step by step:
   1               sync
   setTimeout      macrotask queue: [2]
   .then           already resolved -> microtask queue: [3]
   async IIFE      4 runs SYNCHRONOUSLY
   await null      rest of the function -> microtasks: [3, 5]
   queueMicrotask  microtasks: [3, 5, 6]
   7               sync
   stack empty     drain microtasks: 3, 5, 6
   next macrotask  2

   my mistakes the first time:
   - I thought 4 was async (the async body is sync until await)
   - I forgot 5 (the code after await is a microtask)
   - I thought setTimeout runs before promises (it's the opposite)
*/


/* ============================================================
   5. EXAMPLE 2 (chained .then + a timeout inside a microtask)
   ============================================================ */

async function example2() {
    console.log("--- example 2 ---");
    const out = [];
    out.push("A");
    setTimeout(() => out.push("B"), 0);
    Promise.resolve()
        .then(() => {
            out.push("C");
            setTimeout(() => out.push("D"), 0);
        })
        .then(() => out.push("E"));
    out.push("F");
    await wait(10);
    console.log(out.join(" ")); // A F C E B D
}

/*
   - A, F: sync
   - B is queued as a macrotask during the sync code
   - C runs as a microtask and queues D as a macrotask AFTER B
     (macrotask queue is FIFO: [B, D])
   - E is NOT queued from the start. The second .then waits for the
     promise returned by the first one, so E is queued only after C
     finishes.
   - E still runs before B: the loop drains ALL microtasks,
     including new ones
   - then macrotasks in order: B, D
*/


/* ============================================================
   6. MICROTASK STARVATION (not run here: it would hang)

   function loop() {
       Promise.resolve().then(loop);
   }
   loop();

   - every microtask adds another one, so the queue is never empty
   - the loop never reaches rendering or the next macrotask
   - result: the page FREEZES (no paint, no clicks, no timers)
   - NOT a crash, NOT a stack overflow: each microtask runs on an
     empty call stack

   function loop() {
       setTimeout(loop, 0);
   }
   loop();

   - each run is a separate macrotask
   - the browser can render and handle input between them
   - still infinite (wastes CPU), but the page stays RESPONSIVE

   Summary: to "yield" to the browser you need a MACROTASK.
   await Promise.resolve() is a microtask, so it does NOT yield.
   ============================================================ */


/* ============================================================
   7. COOPERATIVE CONCURRENCY DONE RIGHT (chunking)

   1_one.js only scheduled the FIRST chunk. Putting the whole loop
   inside one setTimeout only delays the freeze.
   Correct: each chunk is a separate macrotask, and we yield between.

   time: O(n) + about n / chunkSize yields (a few ms each)
   extra space: O(1)
   ============================================================ */

const yieldToBrowser = () => new Promise((resolve) => setTimeout(resolve, 0));

async function processInChunks(items, chunkSize, processFn) {
    for (let i = 0; i < items.length; i += chunkSize) {
        const end = Math.min(i + chunkSize, items.length);
        for (let j = i; j < end; j++) processFn(items[j]);
        if (end < items.length) await yieldToBrowser();
    }
}

async function chunking() {
    console.log("--- chunking lets other tasks run in between ---");
    const log = [];
    const items = Array.from({ length: 6 }, (_, i) => i);
    setTimeout(() => log.push("CLICK"), 0); // another task, e.g. a user click
    await processInChunks(items, 2, (item) => log.push(item));
    console.log(log.join(" ")); // 0 1 CLICK 2 3 4 5
}

/*
   Without chunking, CLICK would wait until all items are done.

   Ways to yield:
   - setTimeout(fn, 0): works everywhere, may be clamped to 4ms
   - scheduler.yield(): newer, the continuation gets priority
     over other tasks (check browser support)
   - requestIdleCallback: only when the browser is idle,
     can wait a long time on a busy page
   - await Promise.resolve(): does NOT yield (microtask)
*/


/* ============================================================
   8. OTHER WAYS TO AVOID FREEZING THE UI

   1. do it on the server (best for big data, e.g. aggregating
      100k orders with SQL GROUP BY / SUM)
   2. Web Worker: a real separate thread. No DOM access; data is
      copied with postMessage (structured clone) unless you use
      Transferables
   3. chunking + yielding on the main thread (§7)
   4. optimize first: one pass instead of chaining filter / map /
      reduce many times

   WATCH OUT: "doing it in the background" doesn't exist on the main
   thread. Background means a Web Worker (or the server).
   ============================================================ */


/* ============================================================
   9. NODE.JS NOTE          [SKIP] not needed for frontend interviews

   Node has extra queues: process.nextTick runs before promise
   microtasks; setImmediate runs in its own phase after I/O.
   ============================================================ */

(async () => {
    await example1();
    await example2();
    await chunking();
})();
