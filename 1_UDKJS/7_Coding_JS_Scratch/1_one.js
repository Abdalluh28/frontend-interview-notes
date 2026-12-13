// Run with: node 1_one.js
// Topic: Coding from scratch (DONE)
// debounce, throttle, map, filter, reduce, flat, flattenDeep, deepClone, deepEqual,
// curry, EventEmitter, retry with backoff, concurrency limit
// Asked live: Q1, Q2, Q5-Q9. Written for review only: Q3, Q4, Q8b, Q9b, Q10-Q13.
//
// How this file works:
//   - QUESTION block: the question only.
//   - Runnable code: the model solution + the test calls, with the result next to each line.
//   - ANSWER block: numbered results, short reasons, explanation, WATCH OUT notes.
//   - The synchronous questions print first; the timer questions (debounce/throttle)
//     run one after another at the bottom of the file.

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* =====================================================================
QUESTION 1 - debounce
Implement debounce(fn, delay):
  1. fn runs only after `delay` ms with no new calls.
  2. It runs with the arguments of the LAST call.
  3. It keeps `this` from the call site.
Then trace (what prints, and at what times?):
  const log = debounce((x) => console.log(x, Date.now() - start), 100);
  log("a");                          // t=0
  setTimeout(() => log("b"), 50);    // t=50
  setTimeout(() => log("c"), 200);   // t=200
===================================================================== */

const debounce = (fn, delay) => {
    let timer;
    function debounced(...args) {               // regular function: `this` from the call site
        clearTimeout(timer);                    // cancel the pending call
        timer = setTimeout(() => {              // arrow: uses the wrapper's `this`
            fn.apply(this, args);               // latest args + `this`
        }, delay);
    }
    debounced.cancel = () => {                  // (Question 1c)
        clearTimeout(timer);
        timer = undefined;
    };
    return debounced;
};

const debounceDemo = async () => {
    console.log("\n--- Q1 debounce ---");
    const start = Date.now();
    const log = debounce((x) => console.log(x, Date.now() - start), 100);
    log("a");                                   // cancelled at t=50, never prints
    setTimeout(() => log("b"), 50);             // b ~150
    setTimeout(() => log("c"), 200);            // c ~300
    await sleep(400);
};

/* =====================================================================
ANSWER 1   (score 6/10: code right, trace wrong)
Output:
  b 150
  c 300
  1. t=0   log("a") -> timer set for t=100.
  2. t=50  log("b") -> clearTimeout cancels a's timer, so `a` NEVER prints.
           New timer for t=150.
  3. t=150 timer fires -> "b 150".
  4. t=200 log("c") -> nothing pending to clear -> timer for t=300.
  5. t=300 -> "c 300".
Times are approximate: timers can fire a few ms LATE, never early.

Why a regular function outside and an arrow inside?
  - Outer `function`: gets `this` from the call site (obj.method()).
  - Inner arrow: has no own `this`, so it uses the outer one.
    A regular function inside setTimeout would get `this` = undefined
    (strict) or globalThis (sloppy).

WATCH OUT
  - My mistake: said "a" logs at t=100. My own code clears it at t=50.
    Trace YOUR code, every call.
  - Give the output lines first ("b 150"), then the trace.
  - Use const for functions you never reassign (not `let debounce`).
===================================================================== */

/* =====================================================================
QUESTION 1b - debounce inside a React component
  function SearchBox() {
    const [query, setQuery] = useState("");
    const debouncedSearch = debounce(search, 300);
    return (
      <input value={query} onChange={(e) => {
        setQuery(e.target.value);
        debouncedSearch(e.target.value);
      }} />
    );
  }
The user types "abc" fast. How many times does search run, with which
values? Explain the mechanism, then fix it (with code).
===================================================================== */

/* =====================================================================
ANSWER 1b   (score 4/10: right count, wrong mechanism, fix without code)
  1. search runs 3 times: "a", "ab", "abc" (each ~300 ms after its key).
  2. Mechanism: setQuery -> re-render -> the component body runs again ->
     debounce(search, 300) creates a NEW function with a NEW closure and a
     NEW `timer` (undefined). clearTimeout(undefined) cancels nothing.
     The old timers live in old closures nobody can reach -> all 3 fire.
     KEY IDEA: every render creates new closures.

  Fix 1 - debounce in the effect (most common in React):
    useEffect(() => {
      if (!query) return;                          // skip empty first render
      const id = setTimeout(() => search(query), 300);
      return () => clearTimeout(id);               // runs before next effect + on unmount
    }, [query]);
    The CLEANUP is what debounces: a new query runs the old cleanup first.

  Fix 2 - keep ONE debouncer across renders:
    const debouncedSearch = useMemo(() => debounce(search, 300), []);
    Catches: stale `search` if it uses props/state (keep latest in a ref),
    and a pending call still fires after unmount (needs cancel -> 1c).

WATCH OUT
  - My mistake: said "clears the previous one" -> that would mean 1 call,
    not 3. Result and mechanism contradicted each other.
  - "useEffect with query in deps" alone is NOT a debounce. Without
    setTimeout + cleanup it calls search on every change.
  - Debounce reduces requests but responses can still come back out of
    order -> still need AbortController / ignore flag.
===================================================================== */

/* =====================================================================
QUESTION 1c - debounce.cancel()
Add cancel() so this works:
  const debounced = debounce(fn, 300);
  debounced("x");
  debounced.cancel();   // fn never runs
Then call it in React (with Fix 2) so nothing fires after unmount.
===================================================================== */

const cancelDemo = async () => {
    console.log("\n--- Q1c cancel ---");
    const d = debounce((x) => console.log("ran", x), 50);
    d("x");
    d.cancel();
    await sleep(100);
    console.log("after 100ms: nothing ran");    // after 100ms: nothing ran
};

/* =====================================================================
ANSWER 1c   (score 9/10)
  1. cancel lives on the returned function and shares the SAME closure,
     so it clears the same timer. (Code: see `debounce` above.)
  2. React:
       const debouncedSearch = useMemo(() => debounce(search, 300), []);
       useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);
     The dependency never changes -> the effect never re-runs -> its
     cleanup runs ONLY on unmount.
  3. Works in StrictMode (dev mounts -> cleans up -> mounts again):
     cancel only clears the pending timer, it does not disable the
     debouncer forever.

WATCH OUT
  - Explain WHY the cleanup runs only on unmount; don't wait to be asked.
===================================================================== */

/* =====================================================================
QUESTION 2 - throttle (leading edge)
Implement throttle(fn, delay): run fn immediately, then ignore all calls
until `delay` ms have passed since the last run. Keep `this` and args.
Trace (output lines first):
  log("a");                          // t=0
  setTimeout(() => log("b"), 50);    // t=50
  setTimeout(() => log("c"), 120);   // t=120
  setTimeout(() => log("d"), 150);   // t=150
Then: debounce or throttle for (1) search-as-you-type, (2) a scroll
handler for a "back to top" button, (3) resize recalculating layout?
One line each, WITH the reason.
===================================================================== */

const throttle = (fn, delay) => {
    let waiting = false;
    return function (...args) {
        if (waiting) return;                    // inside the window: ignore
        fn.apply(this, args);                   // leading edge: run now
        waiting = true;
        setTimeout(() => { waiting = false; }, delay);
    };
};

const throttleDemo = async () => {
    console.log("\n--- Q2 throttle ---");
    const start = Date.now();
    const log = throttle((x) => console.log(x, Date.now() - start), 100);
    log("a");                                   // a 0
    setTimeout(() => log("b"), 50);             // ignored
    setTimeout(() => log("c"), 120);            // c 120
    setTimeout(() => log("d"), 150);            // ignored
    await sleep(300);
};

/* =====================================================================
ANSWER 2   (score 7/10: right logic, wrong format, missing reasons)
Output:
  a 0
  c 120
  1. t=0   a runs, window closed until t=100.
  2. t=50  b ignored.
  3. t=120 window open -> c runs, closed until t=220.
  4. t=150 d ignored.
Other common version (no timer):
  if (Date.now() - last >= delay) { last = Date.now(); fn.apply(this, args); }

Use cases:
  1. Search-as-you-type -> DEBOUNCE: one request with the final query.
  2. Scroll "back to top" -> THROTTLE: regular updates WHILE scrolling.
     (Bonus: IntersectionObserver avoids scroll events completely.)
  3. Resize -> DEBOUNCE: only the final size matters.
     Throttle only if the layout must follow the drag live.

WATCH OUT
  - Output lines first: "a 0", "c 120". Not a paragraph.
  - "One line each with the reason" means a reason for EVERY item.
===================================================================== */

/* =====================================================================
QUESTION 2b - throttle with a trailing call
The last event (d at t=150) is the final scroll position and the simple
throttle drops it. Change throttle so the LAST ignored call in a window
runs when the window ends. Same trace, output lines first, with times.
===================================================================== */

const throttleTrailing = (fn, delay) => {
    let timer = null;
    let lastArgs, lastThis;

    const startWindow = () => {
        timer = setTimeout(() => {
            if (lastArgs) {
                fn.apply(lastThis, lastArgs);   // trailing run...
                lastArgs = lastThis = undefined;
                startWindow();                  // ...opens a NEW window
            } else {
                timer = null;                   // nothing pending: open
            }
        }, delay);
    };

    return function (...args) {
        if (timer) {                            // window closed: remember latest call
            lastArgs = args;
            lastThis = this;
            return;
        }
        fn.apply(this, args);                   // leading run
        startWindow();
    };
};

const throttleTrailingDemo = async () => {
    console.log("\n--- Q2b throttle with trailing ---");
    const start = Date.now();
    const log = throttleTrailing((x) => console.log(x, Date.now() - start), 100);
    log("a");                                   // a 0
    setTimeout(() => log("b"), 50);             // b 100 (trailing)
    setTimeout(() => log("c"), 120);            // replaced by d
    setTimeout(() => log("d"), 150);            // d 200 (trailing)
    await sleep(400);
};

/* =====================================================================
ANSWER 2b   (score 7/10: trace matched code, but code broke the rule)
Output:
  a 0
  b 100
  d 200
  1. t=0   a runs, window until t=100.
  2. t=50  b saved.
  3. t=100 b runs (trailing) -> NEW window until t=200.
  4. t=120 c saved.
  5. t=150 d replaces c (c is dropped).
  6. t=200 d runs (trailing) -> new window until t=300.
  7. t=300 nothing saved -> open again.

My version printed a 0, b 100, c 120, d 220: the trailing run set
called = false and did NOT start a new window, so c ran 20 ms after b.

WATCH OUT
  - A trailing run IS a run -> it must start a new window.
  - After tracing a throttle, check the gaps between runs. Any gap
    smaller than `delay` means the code is wrong.
===================================================================== */

/* =====================================================================
QUESTION 3 - Array.prototype.myMap   (not asked live; written for review)
Implement myMap(callback, thisArg) like the real map. What do these give?
  1. [1, 2, 3].myMap((x) => x * 2)
  2. [1, 2, 3].myMap((x, i) => x * i)
  3. [1, 2, 3].myMap(function (x) { return x * this.k; }, { k: 10 })
  4. [1, 2, 3].myMap((x) => x * 2) === [2, 4, 6]   (same array?)
  5. ["1", "2", "3"].map(parseInt)                  (real map)
  6. [1, 2, 3].myMap()                              (no callback)
===================================================================== */

Array.prototype.myMap = function (callback, thisArg) {
    if (typeof callback !== "function") {
        throw new TypeError(callback + " is not a function");
    }
    const len = this.length;
    const res = new Array(len);                 // same length, holes stay holes
    for (let i = 0; i < len; i++) {
        if (i in this) res[i] = callback.call(thisArg, this[i], i, this);
    }
    return res;
};

console.log("--- Q3 map ---");
console.log([1, 2, 3].myMap((x) => x * 2));                               // [ 2, 4, 6 ]
console.log([1, 2, 3].myMap((x, i) => x * i));                            // [ 0, 2, 6 ]
console.log([1, 2, 3].myMap(function (x) { return x * this.k; }, { k: 10 })); // [ 10, 20, 30 ]
// console.log([1, 2, 3].myMap((x) => x * 2) === [2, 4, 6]);                 // false
console.log(["1", "2", "3"].map(parseInt));                               // [ 1, NaN, NaN ]
try { [1, 2, 3].myMap(); } catch (e) { console.log(e.name + ": " + e.message); } // TypeError: undefined is not a function

/* =====================================================================
ANSWER 3
  1. [ 2, 4, 6 ]  - callback runs once per item, results go in a NEW array.
  2. [ 0, 2, 6 ]  - callback gets (item, index, array): 1*0, 2*1, 3*2.
  3. [ 10, 20, 30 ] - thisArg becomes `this` inside a REGULAR function.
     (With an arrow callback thisArg is ignored: arrows have no own this.)
  4. false - map returns a new array; === compares references.
  5. [ 1, NaN, NaN ] - map passes (item, index): parseInt("1", 0) = 1
     (radix 0 = default 10), parseInt("2", 1) = NaN (radix 1 is invalid),
     parseInt("3", 2) = NaN ("3" is not a binary digit).
     Fix: ["1","2","3"].map(Number) or .map((s) => parseInt(s, 10)).
  6. TypeError - the real map checks the callback first.

Explanation: same length as the input, one call per existing index,
never changes the original array.

WATCH OUT
  - Pass all 3 args: callback(item, index, array). Forgetting the index
    breaks code like (x, i) => ...
  - Arrow callback + thisArg = thisArg ignored.
  - SKIP-level: holes in sparse arrays are skipped and stay holes.
===================================================================== */

/* =====================================================================
QUESTION 4 - Array.prototype.myFilter   (not asked live; written for review)
Implement myFilter(callback, thisArg). What do these give?
  1. [1, 2, 3, 4].myFilter((x) => x % 2 === 0)
  2. [0, 1, "", null, "a", undefined, NaN].myFilter(Boolean)
  3. [1, 2, 3].myFilter((x) => x > 5)
  4. const users = [{ n: "A", age: 17 }, { n: "B", age: 20 }];
     const adults = users.myFilter((u) => u.age >= 18);
     adults[0].age = 99;  console.log(users[1].age);
===================================================================== */

Array.prototype.myFilter = function (callback, thisArg) {
    if (typeof callback !== "function") {
        throw new TypeError(callback + " is not a function");
    }
    const res = [];
    for (let i = 0; i < this.length; i++) {
        if (i in this && callback.call(thisArg, this[i], i, this)) {
            res.push(this[i]);                  // push the ITEM, not the callback result
        }
    }
    return res;
};

console.log("\n--- Q4 filter ---");
console.log([1, 2, 3, 4].myFilter((x) => x % 2 === 0));                   // [ 2, 4 ]
console.log([0, 1, "", null, "a", undefined, NaN].myFilter(Boolean));     // [ 1, 'a' ]
console.log([1, 2, 3].myFilter((x) => x > 5));                            // []
const users = [{ n: "A", age: 17 }, { n: "B", age: 20 }];
const adults = users.myFilter((u) => u.age >= 18);
adults[0].age = 99;
console.log(users[1].age);                                                // 99

/* =====================================================================
ANSWER 4
  1. [ 2, 4 ] - keeps items where the callback returns a TRUTHY value.
  2. [ 1, 'a' ] - Boolean(x) is false for 0, "", null, undefined, NaN.
     Common trick to remove falsy values.
  3. [] - nothing passes -> empty array, never undefined.
  4. 99 - filter is SHALLOW: the new array holds the SAME objects.
     Changing adults[0] changes users[1].

WATCH OUT
  - Push the item, not the callback's return value.
  - Result length can be anything from 0 to the input length.
  - filter/map/slice copy the ARRAY, not the objects inside it.
===================================================================== */

/* =====================================================================
QUESTION 5 - Array.prototype.myReduce
Implement myReduce(callback, initialValue) like the real reduce.
Result (or error type) and how many times fn is called:
  const fn = (acc, x) => acc + x;
  1. [1, 2, 3].myReduce(fn)
  2. [1, 2, 3].myReduce(fn, 10)
  3. [5].myReduce(fn)
  4. [].myReduce(fn, 0)
  5. [].myReduce(fn)
Hint: tell "no initial value given" apart from "initial value is undefined".
===================================================================== */

Array.prototype.myReduce = function (callback, initialValue) {
    if (typeof callback !== "function") {
        throw new TypeError(callback + " is not a function");
    }
    const arr = this;
    const len = arr.length;
    let i = 0;
    let acc;

    if (arguments.length >= 2) {                // was an initial value PASSED?
        acc = initialValue;
    } else {
        if (len === 0) {
            throw new TypeError("Reduce of empty array with no initial value");
        }
        acc = arr[0];
        i = 1;
    }

    for (; i < len; i++) {
        if (i in arr) acc = callback(acc, arr[i], i, arr);  // skip holes, pass all 4 args
    }
    return acc;
};

console.log("\n--- Q5 reduce ---");
let calls = 0;
const fn = (acc, x) => { calls++; return acc + x; };
const run = (f) => { calls = 0; try { console.log(f(), "calls:", calls); } catch (e) { console.log(e.name + ": " + e.message, "calls:", calls); } };
run(() => [1, 2, 3].myReduce(fn));              // 6 calls: 2
run(() => [1, 2, 3].myReduce(fn, 10));          // 16 calls: 3
run(() => [5].myReduce(fn));                    // 5 calls: 0
run(() => [].myReduce(fn, 0));                  // 0 calls: 0
run(() => [].myReduce(fn));                     // TypeError: Reduce of empty array with no initial value calls: 0
run(() => [1, 2, 3].myReduce(fn, undefined));   // NaN calls: 3

/* =====================================================================
ANSWER 5   (score 6/10: all 5 results right, ignored the hint, vague error)
  1. 6, 2 calls   - no initial value: acc = 1, start at index 1: 1+2, 3+3.
  2. 16, 3 calls  - 10+1, 11+2, 13+3.
  3. 5, 0 calls   - acc = 5 and there is nothing after it.
  4. 0, 0 calls   - initial value returned as is.
  5. TypeError: Reduce of empty array with no initial value.
  6. (extra) myReduce(fn, undefined) -> NaN, 3 calls:
     undefined + 1 = NaN. An undefined initial value WAS passed.

Explanation: check arguments.length, not `initialValue === undefined`.
My version gave 6 for case 6 because it treated undefined as "missing".

WATCH OUT
  - "Was it passed?" = arguments.length. A default parameter
    (initialValue = x) also replaces undefined, so it doesn't work either.
  - Throw TypeError, not new Error("error"). Name the type.
  - callback(acc, item, index, array): all 4 args.
  - Check typeof callback === "function".
  - SKIP-level: holes are skipped (i in arr).
===================================================================== */

/* =====================================================================
QUESTION 6 - flat(arr, depth = 1) with reduce + recursion
Output exactly as Node prints it:
  const a = [1, [2, [3, [4]]], 5];
  1. flat(a)
  2. flat(a, 2)
  3. flat(a, Infinity)
  4. flat(a, 0)
Then explain how depth decreases in the recursion.
===================================================================== */

const flat = (arr, depth = 1) =>
    arr.reduce((res, item) => {
        if (Array.isArray(item) && depth > 0) {
            res.push(...flat(item, depth - 1));  // one level deeper, one less depth
        } else {
            res.push(item);
        }
        return res;
    }, []);

console.log("\n--- Q6 flat ---");
const a = [1, [2, [3, [4]]], 5];
console.log(flat(a));                           // [ 1, 2, [ 3, [ 4 ] ], 5 ]
console.log(flat(a, 2));                        // [ 1, 2, 3, [ 4 ], 5 ]
console.log(flat(a, Infinity));                 // [ 1, 2, 3, 4, 5 ]
console.log(flat(a, 0));                        // [ 1, [ 2, [ 3, [Array] ] ], 5 ]
console.log(flat(a, 0) === a, flat(a, 0)[1] === a[1]); // false true

/* =====================================================================
ANSWER 6   (score 8/10: all values right, Node format not exact)
  1. [ 1, 2, [ 3, [ 4 ] ], 5 ]
  2. [ 1, 2, 3, [ 4 ], 5 ]
  3. [ 1, 2, 3, 4, 5 ]  - Infinity - 1 === Infinity, so it never stops.
  4. [ 1, [ 2, [ 3, [Array] ] ], 5 ]
     Same values as `a`, but console.log shows only 2 nested levels by
     default, so [4] (3 levels deep) prints as [Array].
     It is a NEW array (=== a is false) holding the SAME inner arrays.

Explanation: each recursive call handles one level of nesting and passes
depth - 1. At depth 0, arrays are pushed as they are, not opened.

WATCH OUT
  - Node prints spaces inside brackets and [Array] past 2 levels.
  - res.push(...huge) passes every item as an argument ->
    RangeError: Maximum call stack size exceeded for very large arrays.
===================================================================== */

/* =====================================================================
QUESTION 7 - flattenDeep without recursion (stack)
Flatten ALL levels, no recursion, explicit stack, keep the order.
Approach, time/space, code, and one edge case.
  flattenDeep([1, [2, [3, [4]]], 5]);   // [ 1, 2, 3, 4, 5 ]
===================================================================== */

const flattenDeep = (arr) => {
    const stack = [...arr];                     // copy: don't mutate the caller's array
    const res = [];
    while (stack.length) {
        const item = stack.pop();
        if (Array.isArray(item)) {
            for (const x of item) stack.push(x); // no spread: safe for huge arrays
        } else {
            res.push(item);
        }
    }
    return res.reverse();                       // pop takes from the end -> reverse
};

console.log("\n--- Q7 flattenDeep ---");
const input = [1, [2, [3]]];
console.log(flattenDeep(input));                // [ 1, 2, 3 ]
console.log(input);                             // [ 1, [ 2, [ 3 ] ] ]  (not mutated)
console.log(flattenDeep([1, [], [[]], 2]));     // [ 1, 2 ]

/* =====================================================================
ANSWER 7   (score 8/10)
  1. Approach: copy the input to a stack; pop; if it's an array push its
     items back, else collect it; reverse at the end.
  2. Time O(n), space O(n), n = total items across all levels.
  3. Edge cases:
     - Input mutation: my first version popped from `arr` directly, so
       the caller's array became []. Fix: const stack = [...arr].
     - Empty nested arrays: [1, [], [[]], 2] -> [ 1, 2 ].
     - WIDE arrays: push(...item) with 200,000 items ->
       RangeError: Maximum call stack size exceeded. Use a loop.
     - DEEP nesting (100,000 levels): fine here, but the recursive flat
       would overflow the call stack. This is WHY interviewers ask for
       the stack version.
     - SKIP-level: holes come out as undefined (built-in flat skips them).

"Edge case" = an input at the boundary of what the code expects (empty,
huge, weird values, effect on the caller's data). Name 1-2 in EVERY
coding answer without being asked.

WATCH OUT
  - pop/shift/splice/sort on an argument changes the caller's data.
===================================================================== */

/* =====================================================================
QUESTION 8 - deepClone
Implement deepClone(value) for primitives, plain objects and arrays.
  const original = { a: 1, b: { c: [1, 2, { d: 3 }] }, date: new Date(0) };
  const copy = deepClone(original);
  copy.b.c[2].d = 99;
  1. original.b.c[2].d
  2. Array.isArray(copy.b.c)
  3. copy.date instanceof Date
  4. What does JSON.parse(JSON.stringify(original)) do to `date`?
     Which built-in keeps it a Date?
===================================================================== */

const deepCloneBasic = (value) => {
    if (value === null || typeof value !== "object") return value;   // primitives (typeof null === "object")
    if (Array.isArray(value)) return value.map((item) => deepCloneBasic(item));
    if (value instanceof Date) return new Date(value.getTime());
    const obj = {};
    for (const [key, v] of Object.entries(value)) obj[key] = deepCloneBasic(v);
    return obj;
};

console.log("\n--- Q8 deepClone ---");
const original = { a: 1, b: { c: [1, 2, { d: 3 }] }, date: new Date(0) };
const copy = deepCloneBasic(original);
copy.b.c[2].d = 99;
console.log(original.b.c[2].d);                 // 3
console.log(Array.isArray(copy.b.c));           // true
console.log(copy.date instanceof Date);         // true
const viaJSON = JSON.parse(JSON.stringify(original));
console.log(typeof viaJSON.date, viaJSON.date); // string 1970-01-01T00:00:00.000Z
console.log(structuredClone(original).date instanceof Date); // true

/* =====================================================================
ANSWER 8   (score 8/10: correct, no edge case named)
  1. 3     - the copy is fully separate at every level.
  2. true  - arrays are checked before the general object branch.
  3. true  - Date handled explicitly.
  4. JSON turns the Date into a STRING ("1970-01-01T00:00:00.000Z").
     JSON also DROPS undefined values and functions, and THROWS on
     circular references. structuredClone keeps Dates (and Maps, Sets,
     cycles).

Limits to mention in one sentence each:
  - circular references -> infinite recursion (Question 8b)
  - Object.entries copies only own enumerable string keys (symbols lost)
  - class instances come back as plain {} (prototype and methods lost)
  - Map / Set become {}
  "In production I'd use structuredClone."

WATCH OUT
  - typeof null === "object" -> check null first.
  - Check Array.isArray BEFORE the plain-object branch.
===================================================================== */

/* =====================================================================
QUESTION 8b - circular references   (SKIPPED in the session; answer below)
  const user = { name: "Abdo" };
  user.self = user;
  deepClone(user);
  1. With the basic deepClone, what happens? Error type?
  2. Fix it so the copy's `self` points to the COPY.
  3. Why WeakMap and not Map?
===================================================================== */

const deepClone = (value, seen = new WeakMap()) => {
    if (value === null || typeof value !== "object") return value;
    if (value instanceof Date) return new Date(value.getTime());
    if (seen.has(value)) return seen.get(value);    // already copied: reuse the copy

    const result = Array.isArray(value) ? [] : {};
    seen.set(value, result);                        // register BEFORE recursing
    for (const [key, v] of Object.entries(value)) {
        result[key] = deepClone(v, seen);
    }
    return result;
};

console.log("\n--- Q8b circular ---");
const user = { name: "Abdo" };
user.self = user;
try { deepCloneBasic(user); } catch (e) { console.log(e.name + ": " + e.message); } // RangeError: Maximum call stack size exceeded
const userCopy = deepClone(user);
console.log(userCopy.self === userCopy, userCopy === user); // true false

/* =====================================================================
ANSWER 8b
  1. RangeError: Maximum call stack size exceeded.
     deepClone(user) -> user.self -> deepClone(user) -> ... forever.
  2. Keep a WeakMap from original object -> its copy. If we see an object
     again, return its copy instead of recursing. seen.set must happen
     BEFORE the recursion, so when we reach `self` the copy is already
     registered -> copy.self === copy.
  3. WeakMap holds its keys weakly (it doesn't keep the originals alive in
     memory) and its keys must be objects, which is what we store.
     A Map also works for one call; WeakMap is the idiomatic choice.

Interview one-liner: "My version doesn't handle cycles, it would throw
RangeError. Fix: a WeakMap of already-copied objects, or structuredClone."
===================================================================== */

/* =====================================================================
QUESTION 9 - deepEqual
Implement deepEqual(a, b): same primitives; arrays/plain objects with the
same keys and deeply equal values. An array and an object are NEVER
equal. No Date/Map/cycles. Approach, code, outputs first, one edge case.
  1. deepEqual(1, 1)
  2. deepEqual({ a: [1, 2] }, { a: [1, 2] })
  3. deepEqual({ a: 1, b: 2 }, { b: 2, a: 1 })
  4. deepEqual({ a: 1 }, { a: 1, b: undefined })
  5. deepEqual([1, 2], { 0: 1, 1: 2 })
  6. deepEqual(NaN, NaN)
===================================================================== */

const deepEqual = (a, b) => {
    if (Object.is(a, b)) return true;           // same primitive or same reference; NaN equals NaN
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) {
        return false;                           // at least ONE side is a primitive
    }
    if (Array.isArray(a) !== Array.isArray(b)) return false;   // array vs object

    const keysA = Object.keys(a);
    if (keysA.length !== Object.keys(b).length) return false;
    return keysA.every((k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
};

console.log("\n--- Q9 deepEqual ---");
console.log(deepEqual(1, 1));                               // true
console.log(deepEqual({ a: [1, 2] }, { a: [1, 2] }));       // true
console.log(deepEqual({ a: 1, b: 2 }, { b: 2, a: 1 }));     // true
console.log(deepEqual({ a: 1 }, { a: 1, b: undefined }));   // false
console.log(deepEqual([1, 2], { 0: 1, 1: 2 }));             // false
console.log(deepEqual(NaN, NaN));                           // true
console.log(deepEqual(1, {}), deepEqual(null, {}));         // false false

/* =====================================================================
ANSWER 9   (score 5/10: output 5 contradicted my code, mixed-type bug,
            skipped approach and edge case)
  1. true  - Object.is(1, 1).
  2. true  - same keys, arrays compared item by item.
  3. true  - key ORDER doesn't matter, only keys + values.
  4. false - 1 key vs 2 keys.
  5. false - Array.isArray differs. Without that check Object.keys gives
     ["0","1"] for BOTH -> true. My code returned true, I wrote false.
  6. true  - Object.is(NaN, NaN) is true (NaN === NaN is false).

Approach: fast path for identical values -> if either is a primitive,
not equal -> array vs object -> key count -> every key recursively.

My bug: the first check used && ("BOTH are primitives"). With only ONE
primitive it fell through to Object.keys:
  deepEqual(1, {})              -> true   (both have 0 keys)
  deepEqual("ab", {0:"a",1:"b"}) -> true
  deepEqual(null, {})           -> TypeError: Cannot convert undefined or null to object

WATCH OUT
  - With &&, ask what happens when only ONE side meets the condition.
  - Object.is(0, -0) is false. If 0 and -0 should match use
    a === b || (a !== a && b !== b).
  - Object.hasOwn stops { a: undefined } matching { b: undefined }.
===================================================================== */

/* =====================================================================
QUESTION 9b - tracing the model deepEqual   (not answered: session ended)
  1. deepEqual({ a: undefined }, { b: undefined })
  2. deepEqual([1, [2, 3]], [1, [2, 3]])
  3. deepEqual(null, null)
  If you delete `Object.hasOwn(b, k) &&`, which result changes?
===================================================================== */

console.log("\n--- Q9b ---");
console.log(deepEqual({ a: undefined }, { b: undefined }));  // false
console.log(deepEqual([1, [2, 3]], [1, [2, 3]]));            // true
console.log(deepEqual(null, null));                          // true
const deepEqualNoHasOwn = (a, b) => {
    if (Object.is(a, b)) return true;
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const keysA = Object.keys(a);
    if (keysA.length !== Object.keys(b).length) return false;
    return keysA.every((k) => deepEqualNoHasOwn(a[k], b[k]));
};
console.log(deepEqualNoHasOwn({ a: undefined }, { b: undefined })); // true  (wrong!)

/* =====================================================================
ANSWER 9b
  1. false - both have 1 key, but b has no own key "a" -> hasOwn fails.
  2. true  - both arrays; 1 vs 1, then [2,3] vs [2,3] recursively.
  3. true  - Object.is(null, null) on the first line.
  Without hasOwn, case 1 becomes TRUE: a.a and b.a are both undefined
  (b.a is MISSING, which also reads as undefined) -> Object.is passes.
  The other two don't change.

WATCH OUT
  - A missing property and a property set to undefined READ the same.
    Use Object.hasOwn / `in` when the difference matters.
===================================================================== */

/* =====================================================================
QUESTION 10 - curry   (not asked live; written for review)
Implement curry(fn): keep collecting arguments until there are at least
fn.length of them, then call fn.
  const add3 = (a, b, c) => a + b + c;
  const c = curry(add3);
  1. c(1)(2)(3)
  2. c(1, 2)(3)
  3. c(1)(2, 3)
  4. c(1, 2, 3)
  5. const add1 = c(1);  add1(2)(3);  add1(10)(10);
  6. curry((a, b = 2) => a + b)(5)
===================================================================== */

const curry = (fn) =>
    function curried(...args) {
        if (args.length >= fn.length) return fn.apply(this, args);   // enough args: call
        return (...more) => curried.apply(this, [...args, ...more]); // not enough: collect more
    };

console.log("\n--- Q10 curry ---");
const add3 = (a, b, c) => a + b + c;
const cAdd = curry(add3);
console.log(cAdd(1)(2)(3));                     // 6
console.log(cAdd(1, 2)(3));                     // 6
console.log(cAdd(1)(2, 3));                     // 6
console.log(cAdd(1, 2, 3));                     // 6
const add1 = cAdd(1);
console.log(add1(2)(3), add1(10)(10));          // 6 21
console.log(curry((a, b = 2) => a + b)(5));     // 7

/* =====================================================================
ANSWER 10
  1-4. 6 - any grouping works: each call adds its args to the ones
       collected so far; once there are 3, add3 runs.
  5. 6 21 - add1 can be reused. Each call builds a NEW array
     [...args, ...more], so the calls don't share state.
  6. 7 - fn.length is 1 here: parameters with a default value (and
     everything after them) are NOT counted. So 1 arg is "enough" and
     b uses its default 2.

Explanation: closure keeps the collected args; compare with fn.length.

WATCH OUT
  - fn.length ignores default params and ...rest -> curry stops early.
  - Never push into a shared args array: c(1) reused twice would mix
    both calls' args. Build a new array each time.
  - Variant they also ask: sum(1)(2)(3)() with unknown length ->
    stop when called with NO arguments.
===================================================================== */

/* =====================================================================
QUESTION 11 - EventEmitter   (not asked live; written for review)
Implement on(name, cb), off(name, cb), once(name, cb), emit(name, ...args).
on returns an "unsubscribe" function.
  const e = new EventEmitter();
  const hi = (n) => console.log("hi", n);
  e.on("greet", hi);
  e.once("greet", (n) => console.log("once", n));
  1. e.emit("greet", "A")
  2. e.emit("greet", "B")
  3. e.off("greet", hi); e.emit("greet", "C")   -> return value?
  4. e.emit("nothing")                          -> return value?
  5. const unsub = e.on("x", () => console.log("x"));
     unsub(); e.emit("x");
===================================================================== */

class EventEmitter {
    #events = new Map();                        // name -> array of listeners

    on(name, cb) {
        if (!this.#events.has(name)) this.#events.set(name, []);
        this.#events.get(name).push(cb);
        return () => this.off(name, cb);        // unsubscribe function
    }

    off(name, cb) {
        const list = this.#events.get(name);
        if (!list) return;
        this.#events.set(name, list.filter((f) => f !== cb));
    }

    once(name, cb) {
        const wrapper = (...args) => {
            this.off(name, wrapper);            // remove itself FIRST
            cb(...args);
        };
        return this.on(name, wrapper);
    }

    emit(name, ...args) {
        const list = this.#events.get(name);
        if (!list || list.length === 0) return false;
        [...list].forEach((cb) => cb(...args)); // copy: listeners may off() during emit
        return true;
    }
}

console.log("\n--- Q11 EventEmitter ---");
const em = new EventEmitter();
const hi = (n) => console.log("hi", n);
em.on("greet", hi);
em.once("greet", (n) => console.log("once", n));
em.emit("greet", "A");                          // hi A   then   once A
em.emit("greet", "B");                          // hi B
em.off("greet", hi);
console.log(em.emit("greet", "C"));             // false
console.log(em.emit("nothing"));                // false
const unsub = em.on("x", () => console.log("x"));
unsub();
console.log(em.emit("x"));                      // false

/* =====================================================================
ANSWER 11
  1. hi A, once A - listeners run in the order they were added.
  2. hi B - the once wrapper removed itself during the first emit.
  3. false - no listeners left for "greet".
  4. false - unknown event: no error, just false (same as Node).
  5. nothing prints, emit returns false - unsub() is off("x", cb).

Explanation: Map of event name -> array of callbacks. once wraps the
callback in a function that removes itself, then calls the original.

WATCH OUT
  - Copy the list before looping in emit: a listener may call off/once
    while you're iterating.
  - once stores the WRAPPER, so off(name, originalCb) won't find it.
    (Node fixes this by saving wrapper.listener = cb.) SKIP-level.
  - Memory leak: listeners never removed keep their closures alive.
    In React, unsubscribe in the useEffect cleanup.
===================================================================== */

/* =====================================================================
QUESTION 12 - retry with exponential backoff   (not asked live)
Implement retry(fn, { retries, delay }):
  - call fn; if it rejects, wait and try again
  - wait delay, then 2*delay, then 4*delay ...
  - after `retries` failed RETRIES, reject with the last error
Trace (times approx):
  A) fn fails twice, then returns "ok"   (retries 3, delay 100)
  B) fn always fails                     (retries 2, delay 50)
===================================================================== */

const retry = async (fn, { retries = 3, delay = 100 } = {}) => {
    for (let attempt = 0; ; attempt++) {
        try {
            return await fn(attempt);           // `return await` so the catch sees rejections
        } catch (err) {
            if (attempt >= retries) throw err;  // out of retries: give up
            await sleep(delay * 2 ** attempt);  // 100, 200, 400 ...
        }
    }
};

const retryDemo = async () => {
    console.log("\n--- Q12 retry ---");
    let start = Date.now();
    const flaky = async (attempt) => {
        console.log("attempt", attempt, "@", Date.now() - start);
        if (attempt < 2) throw new Error("fail " + attempt);
        return "ok";
    };
    console.log(await retry(flaky, { retries: 3, delay: 100 }));
    // attempt 0 @ 0
    // attempt 1 @ 100
    // attempt 2 @ 300
    // ok

    start = Date.now();
    const broken = async (attempt) => {
        console.log("attempt", attempt, "@", Date.now() - start);
        throw new Error("fail " + attempt);
    };
    try {
        await retry(broken, { retries: 2, delay: 50 });
    } catch (e) {
        console.log("gave up:", e.message);
    }
    // attempt 0 @ 0
    // attempt 1 @ 50
    // attempt 2 @ 150
    // gave up: fail 2
};

/* =====================================================================
ANSWER 12
  A) attempt 0 @0 fails -> wait 100 -> attempt 1 @100 fails -> wait 200
     -> attempt 2 @300 succeeds -> "ok".
  B) attempt 0 @0, wait 50 -> attempt 1 @50, wait 100 -> attempt 2 @150
     fails and attempt (2) >= retries (2) -> rejects with "fail 2".
     retries: 2 means 3 attempts in total (1 + 2 retries).

Explanation: a loop with try/catch around `await fn()`; the wait grows
as delay * 2 ** attempt.

WATCH OUT
  - `return await` inside try is REQUIRED. `return fn()` would return
    the promise without awaiting it, so its rejection skips this catch
    and retry never happens (same idea as Async Q7b).
  - Don't retry everything: a 4xx (bad request, 401, 404) will fail
    again. Retry network errors, 5xx, 429.
  - fetch does NOT reject on 500 -> check res.ok and throw yourself,
    or retry never sees the failure.
  - Production: add random jitter to the delay so many clients don't
    retry at the same moment.
===================================================================== */

/* =====================================================================
QUESTION 13 - run tasks with a concurrency limit   (not asked live)
Implement runWithLimit(tasks, limit): tasks is an array of FUNCTIONS
that return promises. At most `limit` run at the same time. Resolve with
the results in INPUT order.
Trace with limit 2 and durations [300, 100, 150, 100] ms:
when does each task start and end, and what is the total time?
===================================================================== */

const runWithLimit = async (tasks, limit) => {
    const results = new Array(tasks.length);
    let next = 0;                               // index of the next task to start

    const worker = async () => {
        while (next < tasks.length) {
            const i = next++;                   // take a task (safe: JS is single-threaded)
            results[i] = await tasks[i]();      // store by INDEX, not push
        }
    };

    const workers = Array.from({ length: Math.min(limit, tasks.length) }, worker);
    await Promise.all(workers);
    return results;
};

const limitDemo = async () => {
    console.log("\n--- Q13 concurrency limit ---");
    const start = Date.now();
    const t = () => Math.round((Date.now() - start) / 10) * 10;   // rounded for stable output
    const makeTask = (id, ms) => async () => {
        console.log("start", id, "@", t());
        await sleep(ms);
        console.log("end  ", id, "@", t());
        return "r" + id;
    };
    const tasks = [300, 100, 150, 100].map((ms, id) => makeTask(id, ms));
    const results = await runWithLimit(tasks, 2);
    console.log(results, "total", t());
    // start 0 @ 0
    // start 1 @ 0
    // end   1 @ 100
    // start 2 @ 100
    // end   2 @ 250
    // start 3 @ 250
    // end   0 @ 300
    // end   3 @ 350
    // [ 'r0', 'r1', 'r2', 'r3' ] total 350
};

/* =====================================================================
ANSWER 13
  t=0    start 0 (300 ms) and start 1 (100 ms)  -> 2 running
  t=100  1 ends -> its worker starts 2 (ends 250)
  t=250  2 ends -> that worker starts 3 (ends 350)
  t=300  0 ends -> no tasks left, worker 1 stops
  t=350  3 ends -> done
  Results: [ 'r0', 'r1', 'r2', 'r3' ] - input order, even though they
  finished in order 1, 2, 0, 3.
  Total ~350 ms. Sequential: 650 ms. No limit: 300 ms (the longest).

Explanation: start `limit` workers; each worker keeps taking the next
index until none are left. Promise.all waits for all workers.

WATCH OUT
  - Tasks must be FUNCTIONS. A promise starts when it is CREATED, so an
    array of promises is already all running - no limit possible.
  - Store by index (results[i]), not push: push gives completion order.
  - If a task rejects, Promise.all rejects right away, but the other
    workers keep running their tasks. Use try/catch per task (or
    allSettled-style objects) if you need every result.
  - Real use: upload 50 files, 3 at a time; avoid hitting rate limits.
===================================================================== */

// ---- run the timer / async questions one after another ----
(async () => {
    await debounceDemo();
    await cancelDemo();
    await throttleDemo();
    await throttleTrailingDemo();
    await retryDemo();
    await limitDemo();
})();