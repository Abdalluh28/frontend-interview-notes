// Try it: paste a component into 0_playground/src/App.jsx
// 7_Performance 2 — memo, useMemo, useCallback, referential equality
// Docs: https://react.dev/reference/react/memo | https://react.dev/reference/react/useMemo | https://react.dev/reference/react/useCallback

import { memo, useState, useMemo, useCallback } from "react";

/* ============================================================
   REFERENTIAL EQUALITY — THE ROOT OF IT ALL

   React compares props, deps arrays and state with Object.is:
   - primitives compare by VALUE:      1 === 1, "a" === "a"     ✅ equal
   - objects/arrays/functions by REFERENCE:
         {} === {}           false
         [] === []           false
         (() => {}) === (() => {})  false

   Every render creates NEW objects, arrays and functions declared inside
   the component. So for React they are "different" every render, even if
   the content is the same. memo, useMemo and useCallback exist to keep
   the SAME reference between renders.
   ============================================================ */


/* ============================================================
   React.memo — SKIP RE-RENDER WHEN PROPS ARE THE SAME

       const List = memo(function List({ items, onSelect }) { ... });

   - memo is a higher-order component: it remembers the last props and, when
     the PARENT re-renders, does a SHALLOW comparison (Object.is per prop).
     All props equal -> reuse last result, skip rendering this subtree.
   - Only affects re-renders caused by the parent. The component still
     re-renders for its own state changes and for context it consumes.
   - Optional 2nd argument: custom compare function (arePropsEqual) — rarely
     needed and easy to get wrong.

   Worth it when the component:
   - renders often with the SAME props, and
   - is slow/heavy (big list, chart), and
   - its parent re-renders a lot for unrelated reasons.
   ============================================================ */


/* ============================================================
   useMemo — REMEMBER A CALCULATED VALUE
       const sorted = useMemo(() => sortItems(items), [items]);
   Recomputes only when a dependency changes. Two uses:
   1. skip an EXPENSIVE calculation on every render
   2. keep the SAME REFERENCE of an object/array passed to a memo child,
      or used as an effect / context dependency

   useCallback — REMEMBER A FUNCTION
       const handleSelect = useCallback(id => setSelected(id), []);
   Same as useMemo(() => fn, deps). Only useful when the function is passed
   to a memo component, used as an effect dependency, or returned from a
   custom hook.

   A useCallback on a function passed to a NORMAL (non-memo) child or a DOM
   element does NOTHING useful.
   ============================================================ */

const ExpensiveList = memo(function ExpensiveList({ items, filter, onSelect }) {
  console.log("render ExpensiveList");
  const start = performance.now();
  while (performance.now() - start < 100) {} // slow
  return (
    <ul>
      {items
        .filter((i) => i.includes(filter.text))
        .map((i) => (
          <li key={i} onClick={() => onSelect(i)}>{i}</li>
        ))}
    </ul>
  );
});

const ITEMS = ["react", "redux", "router", "query", "zustand", "vite"];

export function MemoBrokenDemo() {
  const [count, setCount] = useState(0);
  const [selected, setSelected] = useState(null);

  // ❌ new object + new function every render -> memo is useless
  const filter = { text: "r" };
  const handleSelect = (item) => setSelected(item);

  return (
    <>
      <button onClick={() => setCount((c) => c + 1)}>unrelated: {count}</button> <span>selected: {selected}</span>
      <ExpensiveList items={ITEMS} filter={filter} onSelect={handleSelect} />
    </>
  );
}

export function MemoFixedDemo() {
  const [count, setCount] = useState(0);
  const [selected, setSelected] = useState(null);

  const filter = useMemo(() => ({ text: "r" }), []);          // ✅ same object
  const handleSelect = useCallback((item) => setSelected(item), []); // ✅ same function (setter is stable)

  return (
    <>
      <button onClick={() => setCount((c) => c + 1)}>unrelated: {count}</button> <span>selected: {selected}</span>
      <ExpensiveList items={ITEMS} filter={filter} onSelect={handleSelect} />
      {/* ITEMS is outside the component -> already stable */}
    </>
  );
}
/* Click "unrelated":
   Broken -> "render ExpensiveList" every click, 100ms lag.
   Fixed  -> renders once; clicking an item changes `selected` but the list
             still doesn't re-render (its props are the same). */


/* ============================================================
   useMemo FOR AN EXPENSIVE CALCULATION
   ============================================================ */

function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

export function PrimesDemo() {
  const [limit, setLimit] = useState(200000);
  const [dark, setDark] = useState(false);

  const primeCount = useMemo(() => {
    console.log("calculating primes...");
    let c = 0;
    for (let i = 0; i < limit; i++) if (isPrime(i)) c++;
    return c;
  }, [limit]); // toggling the theme doesn't recalculate

  return (
    <div style={{ background: dark ? "#222" : "#fff", color: dark ? "#fff" : "#000", padding: 8 }}>
      <input type="number" value={limit} step={100000} onChange={(e) => setLimit(Number(e.target.value))} />
      <p>{primeCount} primes below {limit}</p>
      <button onClick={() => setDark((d) => !d)}>toggle theme</button>
    </div>
  );
}


/* ============================================================
   WHEN NOT TO MEMOIZE
   - cheap calculations (map/filter of a few dozen items): the memo itself
     costs something (storing, comparing deps)
   - components that almost always get new props anyway
   - functions passed to DOM elements or non-memo components
   - "just in case" everywhere -> harder to read, and one unstable prop
     (like inline children or an inline object) silently breaks it

   memo and children: <Memo><p>hi</p></Memo> — `children` is a NEW element
   every render -> the memo never skips. Memoize the children too, or
   restructure.

   React Compiler (3_three.jsx) adds these memoizations automatically at
   build time, so in projects using it you rarely write them by hand.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - memo + an inline object/array/function/JSX prop = no effect.
   - useMemo with missing deps -> stale value.
   - useMemo is a performance hint, not a guarantee: React may throw the
     cache away. Never rely on it for correctness.
   - Don't use useMemo to run side effects.
   - Setter functions (setState) and dispatch are already stable — no need
     to wrap them.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What does React.memo do?
   A: Skips re-rendering a component when its parent re-renders and all its
      props are shallowly equal to the previous props.

   Q: Why can memo fail to prevent a re-render?
   A: A prop is a new object/array/function/JSX each render, the component's
      own state changed, or a context it consumes changed.

   Q: useMemo vs useCallback?
   A: useMemo caches a computed value; useCallback caches a function.
      useCallback(fn, deps) === useMemo(() => fn, deps).

   Q: When is useCallback useless?
   A: When the function goes to a DOM element or a non-memoized child and
      isn't an effect/hook dependency — nobody compares its reference.

   Q: Should you memoize everything?
   A: No. Measure first; memoize heavy components with stable props and
      expensive calculations. Memoizing has its own cost and complexity.

   Q: What is referential equality and why does it matter?
   A: Objects/functions compare by reference, and each render creates new
      ones. React's comparisons (memo, deps) treat them as changed unless
      you keep the reference stable.
   ============================================================ */
