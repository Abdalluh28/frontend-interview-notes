// Try it: paste a component into 0_playground/src/App.jsx
// 7_Performance 1 — Wasted renders, measuring, and fixing slowness WITHOUT memo
// Docs: https://react.dev/reference/react/memo#minimizing-props-changes | https://react.dev/learn/react-developer-tools

import { useState } from "react";

/* ============================================================
   3 KINDS OF PERFORMANCE WORK IN REACT

   1. Prevent WASTED RENDERS        -> memo, useMemo, useCallback, moving state,
                                       passing children (this file + 2_two.jsx)
   2. Improve app SPEED/RESPONSIVENESS -> useMemo for heavy calculations,
                                       useTransition / useDeferredValue,
                                       virtualization of long lists (3_three.jsx)
   3. Reduce BUNDLE SIZE            -> code splitting, lazy loading,
                                       fewer/lighter libraries (3_three.jsx)
   ============================================================ */


/* ============================================================
   RECAP: WHEN DOES A COMPONENT RE-RENDER? (3_How_React_Works/1)
   1. its own state changes
   2. a context it consumes changes
   3. its PARENT re-renders  <- the source of most "wasted renders"

   WASTED RENDER = a render that produced no DOM change.
   Usually NOT a problem: rendering is fast. It becomes a problem only when
   - it happens very often (every keystroke, mouse move, scroll), or
   - the component tree under it is big or slow to render.

   RULE: don't optimize blindly. MEASURE first.
   ============================================================ */


/* ============================================================
   MEASURING

   React DevTools (browser extension):
   - Components tab -> ⚙ -> "Highlight updates when components render"
     -> see flashing boxes around everything that re-renders.
   - Profiler tab -> record an interaction -> see:
       which components rendered, how long each took,
       and WHY ("Record why each component rendered" in settings).
   - Ranked chart: slowest components on top.

   Profile with a PRODUCTION build for real numbers (dev mode is slower and
   StrictMode doubles renders). Chrome DevTools Performance tab -> CPU
   throttling to simulate slow phones.
   ============================================================ */


/* ============================================================
   FIX 1: MOVE STATE DOWN

   State that only one part of the UI uses shouldn't live in a big parent.
   Every change of that state re-renders the whole parent subtree.
   ============================================================ */

function SlowComponent() {
  const start = performance.now();
  while (performance.now() - start < 150) {} // pretend this is a heavy subtree (150ms)
  return <p>I am slow 🐢</p>;
}

export function StateTooHigh() {
  const [text, setText] = useState(""); // ❌ only the input needs it

  return (
    <div>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="typing is laggy" />
      <SlowComponent /> {/* re-renders on every keystroke */}
    </div>
  );
}

function SearchInput() {
  const [text, setText] = useState(""); // ✅ moved down into the component that uses it
  return <input value={text} onChange={(e) => setText(e.target.value)} placeholder="typing is smooth" />;
}

export function StateMovedDown() {
  return (
    <div>
      <SearchInput />
      <SlowComponent /> {/* parent doesn't re-render -> slow component doesn't either */}
    </div>
  );
}


/* ============================================================
   FIX 2: LIFT CONTENT UP — PASS COMPONENTS AS CHILDREN

   Sometimes the state must be in the wrapper (e.g. a color picker that
   styles a container). Pass the slow part as `children` from ABOVE:

   - `children` elements are created by the PARENT of the wrapper
   - when the wrapper's state changes, it re-renders, but props.children is
     the SAME element object as before -> React skips it
   ============================================================ */

function ColorBox({ children }) {
  const [color, setColor] = useState("#ffe08a");
  return (
    <div style={{ background: color, padding: 12 }}>
      <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
      {children} {/* not re-rendered when color changes */}
    </div>
  );
}

export function ChildrenTrick() {
  return (
    <ColorBox>
      <SlowComponent />
    </ColorBox>
  );
}

/* These two fixes need NO memo at all. Try them first:
   they're simpler and don't break when someone changes a prop later. */


/* ============================================================
   OTHER CHEAP WINS
   - Keep components pure and avoid heavy work in render (or useMemo it).
   - Don't create components inside components (remount every render).
   - Stable keys in lists (no index keys for dynamic lists, no random keys).
   - Avoid huge single contexts (6_Reducer&Context/3).
   - Debounce/throttle very frequent events (search, resize, scroll).
   ============================================================ */


/* ============================================================
   GOTCHAS
   - Measuring in dev mode with StrictMode -> numbers look 2x worse.
   - "Component re-rendered" is not a bug by itself. Look for SLOW renders.
   - Adding memo everywhere adds comparison cost and complexity for nothing.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is a wasted render? Is it always bad?
   A: A render that results in no DOM change. Usually harmless; only a
      problem when frequent or on big/slow subtrees.

   Q: How do you find performance problems in React?
   A: React DevTools Profiler (what rendered, how long, why) and
      "highlight updates", ideally on a production build, plus the browser
      Performance tab with CPU throttling.

   Q: How can you avoid re-renders without memo?
   A: Move state down to the component that needs it, or lift content up by
      passing the expensive part as children (the element is created by the
      parent, so it isn't re-rendered when the wrapper's state changes).

   Q: What are the main areas of React performance?
   A: Preventing wasted renders, keeping the app responsive (heavy
      calculations, transitions, virtualization), and reducing bundle size.
   ============================================================ */
