// Try it: paste a component into 0_playground/src/App.jsx
// 3_How_React_Works 1 — Render phase, commit phase, what triggers a render
// Docs: https://react.dev/learn/render-and-commit

/* ============================================================
   THE BIG PICTURE: TRIGGER -> RENDER -> COMMIT -> PAINT

   1. TRIGGER   something tells React the UI may need to change
   2. RENDER    React CALLS your components and works out what changed
   3. COMMIT    React applies the changes to the real DOM
   4. PAINT     the BROWSER draws the pixels on screen (not React)

   Important vocabulary trap:
   In React, "render" does NOT mean "update the DOM" or "show on screen".
   Rendering = calling the component functions to get new React elements.
   A component can render and produce ZERO DOM changes.
   ============================================================ */


/* ============================================================
   1. WHAT TRIGGERS A RENDER

   Only two things:
   - the INITIAL render:  createRoot(el).render(<App />)
   - a STATE UPDATE:      setState / dispatch in some component
     (a context value change works the same way: it comes from state
      in the provider's owner)

   NOT a trigger by itself:
   - changing a prop: props only change because the PARENT re-rendered
   - changing a normal variable or a ref (useRef): React doesn't know about it

   Renders are not instant: React SCHEDULES them, usually when the JS engine
   is free, and BATCHES several setState calls into one render (3_three.jsx).
   ============================================================ */


/* ============================================================
   2. RENDER PHASE

   - React starts at the component whose state changed and CALLS it,
     and then calls ALL its children, grandchildren... recursively.
     👉 when a parent re-renders, its children re-render too,
        EVEN IF their props did not change. (unless wrapped in memo)
   - the result is a new tree of React elements (the "virtual DOM").
   - React compares the new tree with the previous one: RECONCILIATION
     (diffing rules -> 2_two.jsx). Internally this works on the Fiber tree
     (4_four.jsx).
   - output of this phase = a list of DOM changes to make ("effects list").

   Rules of the render phase:
   - must be PURE: no side effects, no DOM changes, no fetch, no setState
     of another component
   - can be paused, thrown away and restarted by React (concurrent features),
     so it must be safe to run more than once
   - nothing is visible to the user yet

   "Virtual DOM" = the tree of React elements. It's cheap because they are
   plain JS objects. Re-rendering the whole subtree is fine as long as only
   the real differences are written to the DOM.
   ============================================================ */


/* ============================================================
   3. COMMIT PHASE

   - React inserts / updates / deletes the DOM nodes from the effects list
   - SYNCHRONOUS: done in one go, can't be interrupted, so the user never
     sees a half-updated UI
   - order after the DOM is updated:
       a. refs are attached (ref.current = DOM node)
       b. useLayoutEffect runs (sync, BEFORE the browser paints)
       c. browser paints
       d. useEffect runs (after paint, doesn't block the screen)
   - the commit is done by the RENDERER, not by React core:
       react-dom (web), react-native (mobile), others...
     That's why React itself is renderer-agnostic.
   ============================================================ */

import { useState, useEffect, useLayoutEffect } from "react";

function Child({ label }) {
  console.log(`  render: Child ${label}`); // runs even though props didn't change
  return <p>Child {label}</p>;
}

export function RenderPhasesDemo() {
  const [count, setCount] = useState(0);
  console.log("render: Parent", count);

  useLayoutEffect(() => {
    console.log("useLayoutEffect (DOM updated, not painted yet)");
  });

  useEffect(() => {
    console.log("useEffect (after paint)");
  });

  return (
    <div>
      <button onClick={() => setCount((c) => c + 1)}>Count: {count}</button>
      <Child label="A" />
      <Child label="B" />
    </div>
  );
}
/* Console on click (remove StrictMode to avoid the double logs):
   render: Parent 1
     render: Child A
     render: Child B
   useLayoutEffect (DOM updated, not painted yet)
   useEffect (after paint)

   Child A and B rendered, but their DOM didn't change -> React commits nothing for them.
*/


/* ============================================================
   WHEN DOES A COMPONENT NOT RE-RENDER?

   - its parent didn't render and its own state/context didn't change
   - it's wrapped in React.memo and its props are the same (shallow compare)
   - setState with the SAME value (Object.is) -> React bails out.
     (React may still call the component once before bailing out, but it
      won't render the children or commit anything.)
   - it was passed as `children` / a prop from a parent that didn't render
     (the element object is the same, so React skips it)
   ============================================================ */


/* ============================================================
   GOTCHAS
   - "My component re-rendered but props didn't change" -> normal. Its parent
     rendered. Re-renders are cheap; only optimize when there's a real problem.
   - Changing a variable / ref won't update the screen. Only state does.
   - Don't read DOM sizes in useEffect if you need to change the layout before
     the user sees it -> flicker. Use useLayoutEffect for that.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What happens when you call setState?
   A: React schedules a re-render. In the render phase it calls the component
      and its children, builds a new element tree and diffs it with the old one.
      In the commit phase it applies only the differences to the DOM, then runs
      layout effects, the browser paints, then useEffect runs.

   Q: What is the difference between the render phase and the commit phase?
   A: Render = calling components and computing changes; pure, can be
      interrupted, nothing visible. Commit = writing changes to the DOM;
      synchronous, runs effects.

   Q: Does re-rendering mean the DOM is updated?
   A: No. Rendering is calling the function. The DOM is only touched in the
      commit phase and only where something actually changed.

   Q: Does a child re-render if its props didn't change?
   A: Yes, if its parent re-renders — unless it's memoized with React.memo.

   Q: What is the virtual DOM?
   A: The tree of React elements (JS objects) produced by rendering. React
      compares the new tree with the previous one and updates the real DOM
      only where they differ. Cheap to create, so re-rendering is fine.

   Q: useEffect vs useLayoutEffect?
   A: Both run after the DOM is updated. useLayoutEffect runs synchronously
      before paint (for measuring / adjusting layout without flicker).
      useEffect runs after paint and doesn't block the screen.
   ============================================================ */
