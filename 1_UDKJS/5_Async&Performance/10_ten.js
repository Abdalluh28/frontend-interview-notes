// Run with: node 10_ten.js
// Async: gaps for interviews   [MUST KNOW]
// (filled in after reviewing 1_one.js -> 9_nine.js)

/*
   Reading order for this topic:
   MUST KNOW:    8_eight.js (event loop), 9_nine.js (combinators),
                 10_ten.js (this file), 2_two.js, 4_four.js, 6_six.js
   LIGHT READ:   1_one.js, 3_three.js
   SKIP FOR NOW: 5_five.js, 7_seven.js (generators)
*/

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const getUser = () => wait(30).then(() => ({ id: 1, name: "Abdo" }));
const getPosts = () => wait(30).then(() => ["post 1", "post 2"]);
const failing = () => wait(5).then(() => {
    throw new Error("server down");
});

/* ============================================================
   1. async / await ERROR HANDLING

   await on a rejected promise THROWS at that line, so a normal
   try / catch / finally works.

   WATCH OUT
   - trap 1: return WITHOUT await inside try. The function returns the
     promise before it rejects, so the rejection escapes the catch.
     Fix: return await ... (only matters inside try/catch).
   - trap 2: calling an async function without await or .catch().
     If it rejects -> unhandled rejection.
   ============================================================ */

async function errorHandling() {
    console.log("--- try/catch with await ---");
    async function load() {
        try {
            return await failing();
        } catch (err) {
            console.log("caught:", err.message); // caught: server down
            return null;
        } finally {
            console.log("hide spinner"); // runs either way
        }
    }
    console.log(await load()); // null

    console.log("--- trap: return without await ---");
    async function leaky() {
        try {
            return failing(); // no await -> the catch never sees it
        } catch (err) {
            console.log("never runs");
        }
    }
    await leaky().catch((err) => console.log("escaped:", err.message)); // escaped: server down
}


/* ============================================================
   2. SEQUENTIAL vs PARALLEL await      (very common question)

   sequential: total time = time(a) + time(b)
   parallel:   total time = max(time(a), time(b))

   - use sequential ONLY when step 2 needs step 1's result
     (e.g. getPosts(user.id))
   - independent requests -> start together with Promise.all
   - if failures are ok -> Promise.allSettled
   ============================================================ */

async function sequentialVsParallel() {
    console.log("--- sequential vs parallel ---");
    let start = Date.now();
    const user = await getUser();
    const posts = await getPosts();
    console.log("sequential >= 60ms:", Date.now() - start >= 60); // true

    start = Date.now();
    const [user2, posts2] = await Promise.all([getUser(), getPosts()]);
    console.log("parallel < 60ms:", Date.now() - start < 60); // true
}


/* ============================================================
   3. async CALLBACKS INSIDE forEach

   forEach ignores the promises its callback returns. It never waits.
   Same with map: it gives an ARRAY OF PROMISES, so wrap it in
   Promise.all.

   fix (one by one, in order): for...of with await
   fix (all at once):          await Promise.all(items.map(save))
   ============================================================ */

async function forEachTrap() {
    console.log("--- async forEach doesn't wait ---");
    const log = [];
    const save = (item) => wait(5).then(() => log.push(`saved ${item}`));

    [1, 2].forEach(async (item) => {
        await save(item);
    });
    log.push("done");
    await wait(20);
    console.log(log.join(", ")); // done, saved 1, saved 2 -> "done" came first

    console.log("--- fix: for...of ---");
    log.length = 0;
    for (const item of [1, 2]) {
        await save(item);
    }
    log.push("done");
    console.log(log.join(", ")); // saved 1, saved 2, done

    console.log("--- fix: Promise.all + map ---");
    log.length = 0;
    await Promise.all([1, 2].map((item) => save(item)));
    log.push("done");
    console.log(log.join(", ")); // saved 1, saved 2, done
}


/* ============================================================
   4. fetch DOES NOT REJECT ON 404 / 500

   fetch rejects only on a NETWORK failure (offline, DNS, CORS block)
   or when aborted. An HTTP error status still RESOLVES.
   (axios is different: it rejects on non-2xx by default)

   async function getJson(url) {
       const res = await fetch(url);
       if (!res.ok) {                        // ok = status 200-299
           throw new Error(`HTTP ${res.status}`);
       }
       return res.json();                    // also a promise
   }
   ============================================================ */


/* ============================================================
   5. AbortController: REALLY cancelling a request

   A promise can't be cancelled. Promise.race with a timer only
   IGNORES the slow result (4_four.js). AbortController stops the fetch.

   const controller = new AbortController();
   fetch(url, { signal: controller.signal });
   controller.abort(); // fetch rejects with a DOMException "AbortError"

   Timeout in one line: fetch(url, { signal: AbortSignal.timeout(5000) })
   (rejects with "TimeoutError")

   WATCH OUT: check err.name === "AbortError" in the catch, so a
   cancel you did on purpose isn't shown as an error.
   ============================================================ */

async function abort() {
    console.log("--- AbortController ---");
    const controller = new AbortController();
    controller.abort(); // already aborted -> fetch rejects without any network call
    try {
        await fetch("https://example.com", { signal: controller.signal });
    } catch (err) {
        console.log(err.name); // AbortError
    }
}


/* ============================================================
   6. THE RACE CONDITION IN REACT DATA FETCHING

   The user types "ab" then "abc". Both requests are in flight.
   If "ab" is slower, its response arrives LAST and overwrites the
   "abc" results -> wrong results on screen.

   Fix: abort the old request in the effect cleanup.

   useEffect(() => {
       const controller = new AbortController();

       fetch(`/api/search?q=${query}`, { signal: controller.signal })
           .then((res) => res.json())
           .then((data) => setResults(data))
           .catch((err) => {
               if (err.name !== "AbortError") setError(err);
           });

       return () => controller.abort(); // runs before the next effect
   }, [query]);

   - the cleanup runs when query changes (and on unmount), so only
     the latest request can update state
   - without abort, an "ignore" flag also works:
       let ignore = false;
       ...then((data) => { if (!ignore) setResults(data); });
       return () => { ignore = true; };
     but the old request still uses the network
   - in real projects, TanStack Query handles this for you
   ============================================================ */


/* ============================================================
   7. PROMISIFY (callbacks -> promises)
   ============================================================ */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// for error-first callbacks: cb(err, data)
const promisify = (fn) => (...args) =>
    new Promise((resolve, reject) => {
        fn(...args, (err, data) => (err ? reject(err) : resolve(data)));
    });

async function promisifyDemo() {
    console.log("--- promisify ---");
    function readFileOld(name, cb) {
        setTimeout(() => (name ? cb(null, `content of ${name}`) : cb(new Error("no name"))), 5);
    }
    const readFile = promisify(readFileOld);
    console.log(await readFile("a.txt")); // content of a.txt
    await readFile("").catch((err) => console.log(err.message)); // no name
    await sleep(5);
}

(async () => {
    await errorHandling();
    await sequentialVsParallel();
    await forEachTrap();
    await abort();
    await promisifyDemo();
})();
