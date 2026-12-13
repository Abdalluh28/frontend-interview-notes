// Run with: node 7_seven.js
// Modern JS features — INTERVIEW QUESTIONS (session of 2026-12-09/10)
// Each QUESTION block runs. Q4 must run as CommonJS (this file is CJS).
// Q8 needs two files each, so it is comments only.

/* ============================================================
   QUESTION 1 — let/const and the TDZ
   Exact output of each snippet, run separately. Reason for each line.
   ============================================================ */
// Snippet A (uncomment to run, it throws):
// console.log(typeof x);
// console.log(typeof y);
// let y = 1;
// console.log("end");

{
    const fns = [];
    for (var i = 0; i < 3; i++) {
        let j = i;
        fns.push(() => i + j);
    }
    console.log(fns.map((f) => f()));
}
/* ANSWER
   1. undefined
   2. ReferenceError: Cannot access 'y' before initialization  ("end" never runs)
   3. [ 3, 4, 5 ]

   - typeof on an UNDECLARED name is safe: returns "undefined", no throw.
   - y IS hoisted but not initialized -> TDZ until the let line.
     typeof is NOT safe in the TDZ. Uncaught error stops the script.
   - var i: ONE shared variable, ends at 3 (loop stops when 3 < 3 fails).
     let j: NEW binding per iteration (0, 1, 2). Closures run after the
     loop -> 3+0, 3+1, 3+2.
   WATCH OUT: closures capture the VARIABLE, not its value at push time.
   WATCH OUT: Node prints arrays with spaces: [ 3, 4, 5 ].
*/

/* ============================================================
   QUESTION 1 FOLLOW-UP — let creates AND copies a binding per iteration
   Exact output? Explain how let creates/copies the binding.
   ============================================================ */
{
    const fns = [];
    for (let i = 0; i < 3; i++) {
        fns.push(() => i);
        i++;
    }
    console.log(fns.map((f) => f()));
}
/* ANSWER
   1. [ 1, 3 ]

   - Binding #1: i = 0, closure 1 captures it, body i++ -> binding #1 = 1.
   - Next binding is a COPY of the current value (1), then the header's
     i++ -> 2. 2 < 3: closure 2 captures binding #2, body i++ -> 3.
   - Copy (3), i++ -> 4, 4 < 3 false -> exit.
   - Closures read their binding when CALLED: 1 and 3.
   WATCH OUT (your answer was [0, 2]): you took a snapshot at push time.
   A per-iteration binding can still change during its iteration.
*/

/* ============================================================
   QUESTION 2 — spread, rest, shallow copy (+ React)
   Exact output with reasons. If next goes to setState, which line is
   still a bug? One-line fix.
   ============================================================ */
{
    const state = { user: { name: "abdo" }, tags: ["a", "b"] };
    const next = { ...state, tags: [...state.tags] };
    next.user.name = "ali";
    next.tags.push("c");
    const sorted = next.tags.sort().reverse();
    console.log(state.user.name, state.tags);
    console.log(next.tags, sorted === next.tags);
    const { tags, ...rest } = next;
    console.log(rest);
}
/* ANSWER
   1. ali [ 'a', 'b' ]
   2. [ 'c', 'b', 'a' ] true
   3. { user: { name: 'ali' } }

   - Object spread is SHALLOW: next.user === state.user -> mutation shows
     in both. tags was copied -> push only affects the copy.
   - sort and reverse MUTATE and RETURN THE SAME array -> true.
   - Rest builds a NEW object of the remaining own props, still shallow.
   - React bug: next.user.name = "ali" mutates current state.
     Fix: const next = { ...state, user: { ...state.user, name: "ali" }, tags: [...state.tags, "c"] };
   - Why React misses it: setState / React.memo compare with Object.is.
     Same reference -> "no change" -> no re-render / memo skips render
     and shows the old name.
   WATCH OUT: top-level strings print WITHOUT quotes (ali, not 'ali).
*/

/* ============================================================
   QUESTION 3 — destructuring with defaults
   Exact output with reasons. Fix so the 3rd call gives color "blue".
   ============================================================ */
{
    function setup({ size = 10, theme: { color = "blue" } = {}, ...rest } = {}) {
        return [size, color, rest];
    }
    console.log(setup());
    console.log(setup({ size: null, theme: { color: undefined }, debug: true }));
    try {
        console.log(setup({ size: 0, theme: null }));
    } catch (e) {
        console.log(e.name + ": " + e.message);
    }
}
/* ANSWER
   1. [ 10, 'blue', {} ]
   2. [ null, 'blue', { debug: true } ]
   3. TypeError: Cannot read properties of null (reading 'color')

   - No argument -> outer = {} -> size 10, theme = {} -> color 'blue',
     rest {}.
   - null is a VALUE (kept). undefined (passed or missing) -> default.
     rest gathers leftover PROPERTIES into an OBJECT.
   - theme is null -> = {} not used (defaults only for undefined) ->
     destructuring color from null throws.
   - Fix: take theme out of the pattern:
       function setup({ size = 10, theme, ...rest } = {}) {
         const { color = "blue" } = theme ?? {};
         return [size, color, rest];
       }
   WATCH OUT: ??= is NOT allowed inside a parameter pattern (SyntaxError).
   WATCH OUT: rest is NEVER undefined: always [] or {}.
*/

/* ============================================================
   QUESTION 3b — fundamentals check
   Exact output with one-line reasons.
   ============================================================ */
{
    const { a = 1, b = 2, c = 3 } = { a: undefined, b: null };
    const [x, ...others] = [1];
    const { p, ...restObj } = { p: 1 };
    console.log(a, b, c);
    console.log(x, others);
    console.log(restObj);
}
/* ANSWER
   1. 1 null 3
   2. 1 []
   3. {}

   - undefined -> default, null -> kept, missing -> default.
   - Array rest with nothing left -> [] (you said undefined: wrong).
   - Object rest with nothing left -> {}.
*/

/* ============================================================
   QUESTION 4 — arrow functions and this (Node, CommonJS)
   Exact output IN PRINT ORDER, with reasons.
   Follow-up: same code in a browser classic <script>?
   ============================================================ */
const counterQ4 = {
    count: 0,
    inc() {
        setTimeout(function () {
            this.count++;
            console.log("A", this.count);
        }, 0);
        setTimeout(() => {
            this.count++;
            console.log("B", this.count);
        }, 0);
    },
    reset: () => {
        this.count = 10;
        return this.count;
    },
};
counterQ4.inc();
console.log("C", counterQ4.reset(), counterQ4.count);
/* ANSWER  (A and B print at the END of this file's output: timers)
   1. C 10 0
   2. A NaN
   3. B 1

   - C is sync -> prints first. reset is an arrow in an object literal
     (a literal is NOT a scope) -> this = module.exports in Node CJS ->
     module.exports.count = 10, returns 10. counterQ4.count stays 0.
   - A: regular function called BY the timer -> this is the Timeout
     object (window in browser), not counter -> undefined++ -> NaN.
   - B: arrow takes inc's this = counter -> 0 -> 1.
   - Browser classic script: C 10 0, A 11, B 1. reset sets
     window.count = 10, and A's this is also window -> 11.
   RULE: regular function -> HOW it is called. Arrow -> WHERE defined.
   WATCH OUT: top-level this in Node CJS is module.exports, not global.
*/

/* ============================================================
   QUESTION 5 — ?. , ?? vs ||
   Exact output with reasons. Checkout discount: || or ??, and why?
   ============================================================ */
{
    const cart = { items: [], discount: 0, coupon: "", user: null, getTotal() { return 50; } };
    console.log(cart.discount || 10, cart.discount ?? 10);
    console.log(cart.coupon || "NONE", cart.coupon ?? "NONE");
    console.log(cart.user?.address.city, cart.user?.name ?? "guest");
    console.log(cart.items[0]?.price ?? "empty");
    console.log(cart.getTotal?.(), cart.getTax?.());
    try {
        console.log(cart.user.name);
    } catch (e) {
        console.log(e.name + ": " + e.message);
    }
}
/* ANSWER
   1. 10 0
   2. NONE   (followed by an empty string, invisible)
   3. undefined guest
   4. empty
   5. 50 undefined
   6. TypeError: Cannot read properties of null (reading 'name')

   - || falls back on any FALSY value. ?? only on null/undefined
     (it does not care about truthy/falsy at all).
   - ?. guards a null/undefined BASE and SHORT-CIRCUITS the rest of the
     chain (.address.city is skipped). It is not about missing keys:
     a missing key never throws.
   - items[0] is undefined -> ?.price -> undefined -> ?? "empty".
   - fn?.() skips the call only if fn is null/undefined. If fn were 5,
     it would still throw "is not a function".
   - Reading a property of null is a TypeError, not a ReferenceError
     (ReferenceError = the VARIABLE does not exist).
   - Discount: use ??. With ||, a real 0 discount becomes the fallback
     -> wrong total charged.
*/

/* ============================================================
   QUESTION 5 FOLLOW-UP — what does ?. guard?
   ============================================================ */
{
    const a = { b: null };
    try {
        a?.b.c();
    } catch (e) {
        console.log(e.name + ": " + e.message);
    }
}
/* ANSWER
   1. TypeError: Cannot read properties of null (reading 'c')

   - ?. guards ONLY the value directly to its left (a). a is not
     nullish, so .b.c() runs normally. It fails at READING .c from null,
     before any call. Guard every step: a?.b?.c?.()
*/

/* ============================================================
   QUESTION 6 — firstUnique(str) with a Map (DSA)
   Approach + complexity, code, tests ("leetcode" "aabbcdc" "aabb" "").
   Why would a plain object + key loop give a wrong answer?
   ============================================================ */
{
    const firstUnique = (str) => {
        const count = new Map();
        for (const ch of str) count.set(ch, (count.get(ch) ?? 0) + 1);
        for (const ch of str) if (count.get(ch) === 1) return ch;
        return null;
    };
    console.log(["leetcode", "aabbcdc", "aabb", ""].map(firstUnique));

    const objectVersion = (s) => {
        const c = {};
        for (const ch of s) c[ch] = (c[ch] || 0) + 1;
        for (const k in c) if (c[k] === 1) return k;
        return null;
    };
    console.log(objectVersion("21"), objectVersion("b1"));
}
/* ANSWER
   1. [ 'l', 'd', null, null ]
   2. 1 1   (correct answers are "2" and "b")

   - Count with a Map, then scan the STRING again in order and return
     the first char with count 1. O(n) time, O(k) space (k = distinct
     chars, O(1) for a fixed alphabet).
   - Your version (index or -1) was correct, but a Map keeps insertion
     order, so the FIRST entry that is not -1 is already the answer: no
     need to track the smallest index.
   - Object trap: integer-like keys ("1", "2") are ordered FIRST, in
     ascending numeric order, before other keys. So the key loop
     returns "1". Map always keeps insertion order.
   WATCH OUT (your answer): 1 vs '1' can't clash here, all keys are strings.
*/

/* ============================================================
   QUESTION 7 — copying (spread / JSON / structuredClone) and WeakMap
   Exact output with reasons. Then: what can't structuredClone copy?
   Map-per-DOM-node problem? Why no .size on WeakMap?
   ============================================================ */
{
    const original = { created: new Date(0), tags: new Set(["a"]), meta: { v: 1 }, note: undefined };
    const a = { ...original };
    const b = JSON.parse(JSON.stringify(original));
    const c = structuredClone(original);
    original.meta.v = 2;
    console.log(a.meta.v, b.meta.v, c.meta.v);
    console.log(typeof b.created, b.tags, "note" in b);
    console.log(c.created instanceof Date, c.tags.has("a"));
}
/* ANSWER
   1. 2 1 1
   2. string {} false
   3. true true

   - Spread is shallow (meta shared). JSON and structuredClone are deep.
   - JSON: Date -> ISO string (not restored), Set -> {}, undefined props
     dropped. structuredClone keeps Date, Map, Set, undefined, and
     circular refs.
   - structuredClone throws DataCloneError on FUNCTIONS and DOM nodes,
     and loses prototypes/getters (class instance -> plain object).
   - Map with DOM nodes as keys holds them STRONGLY -> removed nodes
     and their data can't be GC'd -> memory leak. WeakMap holds keys
     weakly -> entry disappears with the node, no cleanup code.
   - No .size / no iteration: entries can vanish whenever GC runs, and
     that timing is unpredictable. Only get/set/has/delete with a key
     you already hold.
*/

/* ============================================================
   QUESTION 8 — ESM vs CommonJS
   ESM:  counter.mjs: export let count = 0; export function inc() { count++; }
         main.mjs:    import { count, inc } from "./counter.mjs";
                      inc(); console.log(count); count = 5;
   CJS:  counter.js:  let count = 0; module.exports = { count, inc() { count++; } };
         main.js:     const { count, inc } = require("./counter");
                      inc(); console.log(count);
   Then: why can bundlers tree-shake ESM? What does import("./Chart.js")
   return, and how does React use it?
   ============================================================ */
/* ANSWER
   1. ESM: 1, then TypeError: Assignment to constant variable.
   2. CJS: 0

   - ESM imports are LIVE, READ-ONLY bindings to the exporter's
     variable: inc() changes count in counter.mjs and main sees 1.
     Assigning to an import throws.
   - CJS: module.exports = { count } COPIES the number 0 into a property
     at export time, and destructuring copies it again. inc() changes
     the module's local variable, not the copies -> 0.
   - Tree-shaking: ESM imports/exports are STATIC (top level, fixed
     names), so the bundler knows at build time what is unused and
     removes it. require() is a runtime function call that can be
     conditional or computed, so the bundler can't be sure.
   - import("./Chart.js") returns a PROMISE of the module object. The
     bundler splits Chart into its own chunk, loaded only when needed.
     React.lazy(() => import("./Chart")) + <Suspense fallback> -> smaller
     first bundle -> faster first load.
*/
