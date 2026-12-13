// INTERVIEW QUESTIONS — Async & Promises (session: Dec 3–7)
// Layout of every question:
//   1. QUESTION block: the question only. Cover the rest and predict.
//   2. ANSWER block: the results, the explanation and WATCH OUT notes.
// Score = my score in the session.
// Helper used in several questions:
//   const wait = (ms, v) => new Promise(res => setTimeout(() => res(v), ms));

/* ============================================================
   Q1. Event loop basics                             (score 8/10)

   QUESTION
   What does this print, and in what order? For each line, explain
   WHY it runs when it does, and name the queue its callback goes to.

   console.log('A');
   setTimeout(() => { console.log('B'); }, 0);
   Promise.resolve().then(() => { console.log('C'); });
   console.log('D');

   Part 2: In 2-3 sentences, what does the event loop do? When does
   it pick the next task, and when does it run microtasks?
   ============================================================ */

/* ANSWER
   Output: A, D, C, B
   1. A: sync, runs on the call stack.
   2. setTimeout: the timer is handed to the browser (Web APIs). When
      it expires, the callback goes to the MACROTASK (task) queue.
      0 ms means "as soon as possible", not "now".
   3. Promise.resolve() is already resolved, so the .then callback
      goes straight to the MICROTASK queue.
   4. D: sync.
   5. The script (itself a macrotask) ends, the stack is empty, and
      the microtask queue is drained: C.
   6. Next macrotask: B.

   Event loop: the engine runs one macrotask until the stack is empty.
   Then the WHOLE microtask queue is drained (including microtasks
   added while draining). Then the browser MAY render. Then the next
   macrotask.

   WATCH OUT
   - The event loop doesn't RUN code; the engine does. The loop decides
     what goes onto the stack next.
   - Rendering happens "maybe", about once per frame, not after every task.
   - An endless chain of microtasks blocks rendering.
*/

/* ============================================================
   Q1b. async/await output order                     (score 5/10)

   QUESTION
   What's the output order? Say exactly what `await` does to the
   rest of the function.

   async function foo() {
     console.log('1');
     await null;
     console.log('2');
   }
   console.log('3');
   setTimeout(() => console.log('4'), 0);
   foo();
   Promise.resolve().then(() => console.log('5'));
   console.log('6');
   ============================================================ */

/* ANSWER
   Output: 3, 1, 6, 2, 5, 4
   1. 3: sync.
   2. setTimeout callback -> macrotask queue.
   3. foo() runs SYNCHRONOUSLY until its first await: logs 1.
   4. await null: foo pauses, and the REST of foo (log 2) is queued as
      ONE microtask right now. foo returns a pending promise.
   5. .then(log 5) is queued as the second microtask.
   6. 6: sync.
   7. Microtasks in FIFO order: 2, then 5.
   8. Macrotask: 4.

   RULE: await x  ~  Promise.resolve(x).then(restOfFunction)
   Everything before the first await is sync; everything after is a
   microtask.

   WATCH OUT
   - I said 5 before 2: I thought await takes two steps (first "await
     finishes", then queue log 2). Wrong: the continuation is queued
     once, at the moment the await line runs.
   - State the rule when the question asks "what does await do".
*/

/* ============================================================
   Q1c. Awaiting another async function              (score 8/10)

   QUESTION
   What's the output? When does b's body run relative to the await?

   async function a() {
     console.log('a1');
     await b();
     console.log('a2');
   }
   async function b() {
     console.log('b1');
   }
   console.log('s');
   a();
   Promise.resolve().then(() => console.log('p'));
   console.log('e');
   ============================================================ */

/* ANSWER
   Output: s, a1, b1, e, a2, p
   1. s: sync.
   2. a() runs sync: a1.
   3. b() must be evaluated BEFORE await can do anything. Calling an
      async function runs its body sync until its first await. b has
      none, so it logs b1 and returns an already-resolved promise.
   4. await pauses a and queues "log a2" as a microtask. a() returns a
      pending promise.
   5. .then(log p) is queued second.
   6. e: sync.
   7. Microtasks: a2, then p.

   WATCH OUT
   - "b runs directly without using await" is fuzzy. The rule: an async
     function's body is sync until its first await.
   - Answer the exact question in one sentence first: b's body runs
     BEFORE the await pauses anything.
*/

/* ============================================================
   Q2. Promise chaining and errors                   (score 7/10)

   QUESTION
   What does this print? Why does each line run or get skipped?
   What value does the final promise (from .finally) resolve with?

   Promise.resolve(1)
     .then(x => { console.log('A', x); return x + 1; })
     .then(x => { console.log('B', x); throw new Error('boom'); })
     .then(x => { console.log('C', x); return x * 10; })
     .catch(err => { console.log('D', err.message); return 5; })
     .then(x => { console.log('E', x); })
     .finally(() => console.log('F'));
   ============================================================ */

/* ANSWER
   Output:
   A 1
   B 2
   D boom
   E 5
   F
   1. A 1: returns 2 -> next promise fulfills with 2.
   2. B 2: throws -> next promise is REJECTED with Error('boom').
   3. C is skipped: a rejection skips fulfillment handlers until it
      reaches a rejection handler (.catch or .then's 2nd argument).
   4. D boom: .catch RETURNS 5 -> the chain is fulfilled again.
   5. E 5: returns nothing -> fulfills with undefined.
   6. F: .finally runs on either outcome and gets no argument.

   Final value: undefined. .finally PASSES THROUGH the previous result.

   WATCH OUT
   - Write the actual output lines, not just a description of the flow.
   - A .catch that returns a value RECOVERS the chain. Re-throw to keep
     it rejected.
   - The undefined comes from E, not from .finally.
*/

/* ============================================================
   Q2b. .catch that re-throws, .finally return value  (score 4/10)

   QUESTION
   Write the exact output, one line per log. What does .finally do to
   the value 99 and to the error that reaches it?

   Promise.resolve(1)
     .then(x => { throw new Error('first'); })
     .catch(err => { console.log('A', err.message); throw new Error('second'); })
     .then(() => console.log('B'))
     .finally(() => { console.log('C'); return 99; })
     .then(x => console.log('D', x))
     .catch(err => console.log('E', err.message));
   ============================================================ */

/* ANSWER
   Output:
   A first
   C
   E second
   1. The first .then throws -> rejected with 'first'.
   2. .catch logs "A first", then throws -> rejected with 'second'.
   3. B skipped: fulfillment handler, chain is rejected.
   4. .finally logs C. Its return value (99) is IGNORED, and the
      rejection ('second') PASSES THROUGH unchanged.
   5. D skipped, same reason as B.
   6. .catch logs "E second".

   RULE for .finally: it doesn't see the value and doesn't change the
   outcome. Exception: if its callback THROWS or returns a REJECTED
   promise, that rejection replaces the result.

   WATCH OUT
   - I said "finally returns 99 to the next promise". Wrong: ignored.
   - I said the error is "unhandled" and then let D run. Self-
     contradiction: if it's still rejected, D can't run.
   - Give the output first, then the trace.
*/

/* ============================================================
   Q2c. .finally: return vs throw                    (score 9/10)

   QUESTION
   Two separate chains (ignore which prints first). For each, write the
   exact line it logs and the reason in one sentence.

   // Chain 1
   Promise.reject(new Error('x'))
     .finally(() => 'ignored?')
     .then(v => console.log('ok', v), e => console.log('fail', e.message));

   // Chain 2
   Promise.resolve('v')
     .finally(() => { throw new Error('f'); })
     .then(v => console.log('ok', v), e => console.log('fail', e.message));
   ============================================================ */

/* ANSWER
   1. fail x: .finally ignores its return value and passes the
      rejection through to the rejection handler.
   2. fail f: the throw in .finally REPLACES the fulfilled result.
      The chain is now rejected with Error('f'), and 'v' is lost.

   WATCH OUT
   - Promises don't "throw"; they are REJECTED with a reason.
     Functions throw.
   - .then(onFulfilled, onRejected): the 2nd argument is a rejection
     handler.
*/

/* ============================================================
   Q3. Promise.all / allSettled / race / any         (score 8/10)

   QUESTION
   const p1 = new Promise(res => setTimeout(() => res('a'), 100));
   const p2 = new Promise((_, rej) => setTimeout(() => rej(new Error('b')), 50));
   const p3 = new Promise(res => setTimeout(() => res('c'), 200));

   For each one: (1) fulfills or rejects? (2) with what value (exact
   shape)? (3) at about what time?
   Promise.all([p1, p2, p3])
   Promise.allSettled([p1, p2, p3])
   Promise.race([p1, p2, p3])
   Promise.any([p1, p2, p3])
   ============================================================ */

/* ANSWER
   1. all: REJECTS at ~50 ms with p2's reason (the same Error('b')
      object, not wrapped). Fails fast. p1 and p3 keep running; their
      results are ignored.
   2. allSettled: FULFILLS at ~200 ms with
      [ { status: 'fulfilled', value: 'a' },
        { status: 'rejected',  reason: Error('b') },
        { status: 'fulfilled', value: 'c' } ]
      Input order. Never rejects.
   3. race: REJECTS at ~50 ms with Error('b'). It settles the SAME WAY
      as the first promise to settle.
   4. any: FULFILLS at ~100 ms with 'a' (first fulfillment, rejections
      ignored). If ALL reject -> rejects with AggregateError.

   WATCH OUT
   - race doesn't "fulfill when any settles": it copies the first
     settle, fulfill OR reject.
   - Nothing cancels the other promises.
   - Give the actual values, not just the general shape.
*/

/* ============================================================
   Q4. Implement Promise.all (live coding)           (score 8/10)

   QUESTION
   Implement promiseAll(promises):
   - resolve with an array of results in INPUT order
   - reject as soon as any input rejects, with that reason
   - handle an empty array
   - accept non-promise values, e.g. promiseAll([1, p1])
   Approach first, then code, then a happy-path and a rejection test.
   ============================================================ */

/* ANSWER
   Approach: return a new promise. Wrap each item with Promise.resolve
   so plain values work. Store each result AT ITS INDEX. Count
   completions; resolve when the count equals the length. Pass reject
   directly: the first rejection settles the outer promise, and later
   settles are ignored because a promise settles only once.
   Empty array -> resolve([]) immediately. O(n) time, O(n) space.

   function promiseAll(promises) {
     return new Promise((resolve, reject) => {
       const results = new Array(promises.length);
       let completed = 0;
       if (promises.length === 0) return resolve([]);
       promises.forEach((item, index) => {
         Promise.resolve(item).then((value) => {
           results[index] = value;
           completed++;
           if (completed === promises.length) resolve(results);
         }, reject);
       });
     });
   }

   Trace: promiseAll([p(100,'a'), 2, p(50,'c')])
   2 first (completed=1), 'c' at 50 ms (2), 'a' at 100 ms (3)
   -> resolves ['a', 2, 'c'].

   WATCH OUT
   - Resolve with an array of VALUES, not "an array of promises".
   - You can't "stop" the other promises; reject just settles the
     outer promise once.
   - State the complexity with the approach.
   - Tests are traces with concrete values, not descriptions.
*/

/* ============================================================
   Q4b. Why a counter, not the index?                (score 9/10)

   QUESTION
   A candidate wrote this instead of the counter:
     if (index === promises.length - 1) resolve(results);
   Give a concrete input where it gives the wrong result, write
   EXACTLY what it resolves with, and explain the bug in one sentence.
   ============================================================ */

/* ANSWER
   Input: promiseAll([p1, p2]), p1 -> 'a' at 1000 ms, p2 -> 'c' at 50 ms.
   At 50 ms p2 (the last index) finishes, the check passes, and it
   resolves with [ <1 empty item>, 'c' ] instead of ['a', 'c'].
   Bug: completion order isn't input order, so count completions
   instead of checking which index finished.

   WATCH OUT
   - new Array(2) has EMPTY SLOTS, not undefined. Node prints
     [ <1 empty item>, 'c' ].
   - Bonus: the resolved array is the same REFERENCE, so p1's later
     write (results[0] = 'a') mutates it after the caller received it.
*/

/* ============================================================
   Q5. Sequential vs parallel await                  (score 9/10)

   QUESTION
   async function A() {
     const x = await wait(1000, 'x');
     const y = await wait(1000, 'y');
     return [x, y];
   }
   async function B() {
     const px = wait(1000, 'x');
     const py = wait(1000, 'y');
     return [await px, await py];
   }
   1. About how long does A() take? B()? Why?
   2. Rewrite A with Promise.all so it takes as long as B.
   3. Give one real case where A's sequential style is correct.
   ============================================================ */

/* ANSWER
   1. A ~2000 ms, B ~1000 ms. A promise starts its work when it's
      CREATED, not when it's awaited. In A the 2nd wait() isn't even
      called until the 1st await finishes. In B both timers start at
      ~0 ms and run concurrently; the awaits just collect results.
   2. async function A() {
        const [x, y] = await Promise.all([wait(1000, 'x'), wait(1000, 'y')]);
        return [x, y];
      }
   3. When the 2nd call NEEDS DATA from the 1st: fetch the user, then
      use user.id to fetch their orders. Also ordered writes and rate
      limits.

   WATCH OUT
   - Say "concurrently", not "in parallel": JS is single-threaded; the
     browser runs the timers while your code waits.
   - In B, if py rejects while you're still awaiting px, nobody is
     listening to py yet -> possible unhandled rejection warning.
     Promise.all attaches handlers to all of them immediately.
*/

/* ============================================================
   Q6. await inside forEach                          (score 5/10)

   QUESTION
   async function run() {
     [1, 2, 3].forEach(async (id) => {
       const r = await wait(100, id);
       console.log('got', r);
     });
     console.log('done');
   }
   run();
   1. Exact output, one line per log, with the approximate time.
   2. Why does 'done' print where it does?
   3. Fix it two ways: one id at a time, and all at once. 'done' must
      print last in both.
   ============================================================ */

/* ANSWER
   1. done   (~0 ms)
      got 1  (~100 ms)
      got 2  (~100 ms)
      got 3  (~100 ms)
   2. forEach calls each async callback and THROWS AWAY the returned
      promise. All three start their timers at ~0 ms, forEach returns,
      and 'done' logs right away.
   3. One at a time (~300 ms):
      async function run() {
        for (const id of [1, 2, 3]) {
          const r = await wait(100, id);
          console.log('got', r);
        }
        console.log('done');
      }
      All at once (~100 ms):
      async function run() {
        await Promise.all(
          [1, 2, 3].map(async (id) => {
            const r = await wait(100, id);
            console.log('got', r);
          })
        );
        console.log('done');
      }

   WATCH OUT
   - I said the got lines log "immediately". No: ~100 ms.
   - I called wait(item): wrong arguments (the signature is wait(ms, v)).
     Read the helper's signature first.
   - My fixes dropped the 'got' logs and 'done'. Before saying "done"
     in live coding: right arguments? same behavior as the original?
     every requirement met?
   - await only works inside an async function (or top-level ESM).
*/

/* ============================================================
   Q6b. Completion order vs result order             (score 9/10)

   QUESTION
   async function run() {
     const results = await Promise.all(
       [[1, 300], [2, 100], [3, 200]].map(async ([id, ms]) => {
         const r = await wait(ms, id);
         console.log('got', r);
         return r * 10;
       })
     );
     console.log('results', results);
   }
   run();
   1. Exact output, one line per log, with the approximate time.
   2. Why can the order of the 'got' lines differ from 'results'?
   ============================================================ */

/* ANSWER
   1. got 2                   (~100 ms)
      got 3                   (~200 ms)
      got 1                   (~300 ms)
      results [ 10, 20, 30 ]  (~300 ms)
   2. Each 'got' logs when its own timer finishes (completion order).
      Promise.all stores each result AT ITS INDEX (like results[index]
      in my own promiseAll), so results are in input order.

   WATCH OUT
   - Explain the HOW (stored by index), not just "it must be in order".
*/

/* ============================================================
   Q7. fetch and HTTP errors                         (score 4/10)

   QUESTION
   async function getUser(id) {
     try {
       const res = await fetch(`/api/users/${id}`);
       const data = await res.json();
       return data;
     } catch (err) {
       console.log('failed:', err.name);
       return null;
     }
   }
   1. Server responds 404 with { "error": "Not found" }. Does the catch
      run? What does getUser return?
   2. Server responds 500 with an HTML error page. What happens, and
      what does it log?
   3. When does fetch itself reject? Give the error name.
   4. Fix it so ANY non-2xx response goes to the catch.
   ============================================================ */

/* ANSWER
   1. No. fetch resolves for any HTTP response. res.ok is false but
      nobody checks it. getUser returns { error: 'Not found' }, and the
      caller thinks it's a user.
   2. fetch resolves, then res.json() tries to parse HTML and REJECTS
      with SyntaxError. The catch runs, logs "failed: SyntaxError",
      returns null. Right catch, wrong reason.
   3. Only when no HTTP response arrives: offline, DNS failure,
      connection refused, CORS block -> TypeError (e.g. "Failed to
      fetch"). Also when aborted -> AbortError.
   4. async function getUser(id) {
        try {
          const res = await fetch(`/api/users/${id}`);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return await res.json();
        } catch (err) {
          console.log('failed:', err.name, err.message);
          return null;
        }
      }

   WATCH OUT
   - I said 500 is "same as 404". No: I stopped tracing at fetch and
     didn't follow res.json(). Trace EVERY await.
   - "fetch returns errors" -> fetch REJECTS.
   - A "fix it" question needs code, not one phrase.
*/

/* ============================================================
   Q7b. return vs return await inside try            (score 9/10)

   QUESTION
   Using the fixed getUser from Q7:
   1. Server responds 404 with { "error": "Not found" }. Exact line the
      catch logs?
   2. What does getUser return?
   3. Remove the await from `return await res.json()`. Server responds
      200 with an HTML body. Does the catch run? What does the CALLER get?
   ============================================================ */

/* ANSWER
   1. failed: Error HTTP 404
   2. null
   3. No. `return res.json()` hands back the still-PENDING promise and
      leaves the try block immediately. The parse fails later, OUTSIDE
      the try, so getUser's promise adopts the rejection: the caller
      gets a promise that rejects with SyntaxError.

   RULE: inside try, use `return await` if the catch must cover it.
*/

/* ============================================================
   Q8. React race condition + AbortController        (score 6/10)

   QUESTION
   function Search({ query }) {
     const [results, setResults] = useState([]);
     useEffect(() => {
       fetch(`/api/search?q=${query}`)
         .then(res => res.json())
         .then(data => setResults(data));
     }, [query]);
     return <List items={results} />;
   }
   The user types "a", then quickly "ab". Request "a" takes 800 ms,
   request "ab" takes 200 ms.
   1. What does the screen show at the end? Trace the timeline.
   2. Fix it with AbortController. Write the full useEffect.
   3. What does fetch reject with when aborted (error name), and how do
      you avoid logging a fake error?
   ============================================================ */

/* ANSWER
   1. t=0: request A starts (done ~800). t~50: query "ab", request B
      starts (done ~250); A is NOT cancelled. t~250: setResults(ab).
      t~800: setResults(a) OVERWRITES it.
      End: the input shows "ab", the list shows results for "a".
      The last response to ARRIVE wins, not the last one requested.
   2. useEffect(() => {
        const controller = new AbortController();
        fetch(`/api/search?q=${query}`, { signal: controller.signal })
          .then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
          })
          .then((data) => setResults(data))
          .catch((err) => {
            if (err.name === 'AbortError') return; // we cancelled it
            console.error(err);                    // real error
          });
        return () => controller.abort();
      }, [query]);
      Cleanup runs before the next effect, so the old request is
      aborted and can never call setResults.
   3. A DOMException with name 'AbortError'. Ignore it; handle every
      other error.

   WATCH OUT
   - I created the controller in the component BODY: a new one on every
     render. Create it INSIDE the effect.
   - My code had no .catch, so the abort -> unhandled rejection. My
     code contradicted my own Part 3.
   - Don't forget res.ok in live coding.
   - StrictMode (dev) runs effects twice: the first request shows as
     "canceled" in the Network tab. That's the cleanup working.
*/

/* ============================================================
   Q8b. The `ignore` flag alternative                (score 8/10)

   QUESTION
   1. Write the useEffect with a `let ignore = false` flag that the
      cleanup sets to true.
   2. One concrete difference between the flag and AbortController:
      what does each one actually stop?
   ============================================================ */

/* ANSWER
   1. useEffect(() => {
        let ignore = false;
        fetch(`/api/search?q=${query}`)
          .then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
          })
          .then((data) => { if (!ignore) setResults(data); })
          .catch((err) => { if (!ignore) console.error(err); });
        return () => { ignore = true; };
      }, [query]);
   2. The flag only stops the stale response from UPDATING STATE; the
      request still downloads and is parsed. AbortController CANCELS
      the request itself (saves bandwidth, skips parsing). The flag
      works with ANY promise, even ones that can't be aborted.

   WATCH OUT
   - I kept `if (err.name === 'AbortError')` from the previous answer:
     dead code here, nothing aborts. Don't copy-paste blindly.
   - Stale ERRORS should be ignored too: check the flag in .catch.
*/
