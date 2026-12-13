// Try it: paste a component into 0_playground/src/App.jsx
// 3_How_React_Works 4 — Fiber, concurrent rendering, StrictMode
// Docs: https://react.dev/reference/react/useTransition | https://react.dev/reference/react/useDeferredValue | https://react.dev/reference/react/StrictMode

import { memo, useState, useTransition, useDeferredValue, useEffect } from "react";

/* ============================================================
   FIBER — THE ENGINE BEHIND RECONCILIATION (React 16+)

   Old reconciler ("stack reconciler") rendered the whole tree RECURSIVELY
   in one go. A big tree blocked the main thread -> typing/animations froze.

   Fiber is the rewrite. A FIBER is a JS object for each component instance
   or DOM element, holding:
   - type, key, props, state (the hooks list), pending updates
   - links: child, sibling, return (parent) -> a linked list, not a recursion
   - flags: what must be done in the commit (insert, update, delete...)

   Because it's a linked list that React walks with a loop, rendering can be
   split into small UNITS OF WORK:
   - pause, let the browser handle input, then continue
   - give priority to urgent updates (typing) over slow ones (a big list)
   - throw away work that's no longer needed and restart

   The fiber tree is NOT recreated each render; it's mutable and reused.
   React keeps two trees (double buffering):
   - CURRENT tree: what's on screen
   - WORK-IN-PROGRESS tree: being built in the render phase
   On commit, the work-in-progress becomes the current tree.

   Only the RENDER phase is interruptible. The COMMIT is always synchronous.
   ============================================================ */


/* ============================================================
   CONCURRENT RENDERING (React 18+)

   Built on Fiber. React can prepare more than one version of the UI and
   interrupt a slow render to handle something more urgent.
   It's opt-in through concurrent features:

   - useTransition / startTransition: mark an update as NON-URGENT.
       const [isPending, startTransition] = useTransition();
       startTransition(() => setTab("posts"));
     Typing stays responsive, React renders the heavy part in the background,
     and can drop it if a newer update comes in.

   - useDeferredValue: get a "lagging" copy of a value; the slow part renders
     with the old value until React has time.

   - Suspense: show a fallback while a part of the tree is waiting
     (lazy components, data with frameworks / use()).
   ============================================================ */

// memo: SlowList only re-renders when `text` changes (7_Performance)
const SlowList = memo(function SlowList({ text }) {
  const items = [];
  for (let i = 0; i < 300; i++) {
    const start = performance.now();
    while (performance.now() - start < 1) {} // fake 1ms work per item
    items.push(<li key={i}>{text} #{i}</li>);
  }
  return <ul>{items}</ul>;
});

export function DeferredDemo() {
  const [text, setText] = useState("");
  const deferredText = useDeferredValue(text); // urgent: input; deferred: list

  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="type fast" />
      {text !== deferredText && <p>updating list…</p>}
      <SlowList text={deferredText} />
      {/* try <SlowList text={text} /> -> the input freezes while typing */}
    </>
  );
}

export function TransitionDemo() {
  const [tab, setTab] = useState("home");
  const [isPending, startTransition] = useTransition();

  function selectTab(next) {
    startTransition(() => setTab(next)); // non-urgent, can be interrupted
  }

  return (
    <>
      <button onClick={() => selectTab("home")}>Home</button>
      <button onClick={() => selectTab("list")}>Slow list</button>
      {isPending && <span> loading…</span>}
      {tab === "home" ? <p>Home</p> : <SlowList text="row" />}
    </>
  );
}


/* ============================================================
   STRICT MODE

   <StrictMode> is a development-only tool. It does NOTHING in production.
   In development it:
   1. renders every component TWICE (and runs useState/useMemo initializers
      and reducers twice) -> finds impure components
   2. runs every effect mount -> cleanup -> mount again -> finds effects
      without a proper cleanup
   3. warns about deprecated APIs

   Why: concurrent rendering may render a component more than once, and
   features like Activity / Fast Refresh may unmount and remount it. Code that
   survives StrictMode survives those.

   "My fetch runs twice in development!" -> that's StrictMode. The fix is a
   cleanup (ignore flag / AbortController), not removing StrictMode.
   ============================================================ */

export function StrictModeEffectDemo() {
  useEffect(() => {
    console.log("connect");
    return () => console.log("disconnect"); // dev: connect, disconnect, connect
  }, []);

  return <p>Open the console</p>;
}


/* ============================================================
   GOTCHAS
   - Logs printed twice in development -> StrictMode, not a bug in React.
   - Transitions don't make code faster; they keep the UI responsive while
     slow rendering happens.
   - startTransition can't be used for controlled input values (the input
     must update urgently) -> use useDeferredValue for the slow part instead.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is React Fiber?
   A: The reconciliation engine since React 16. Every component/element is a
      fiber (a unit of work) linked as a tree of child/sibling/return pointers.
      This lets React split rendering into chunks, pause, prioritize and
      restart work instead of rendering everything in one blocking pass.

   Q: Which phase can be interrupted?
   A: Only the render phase. The commit phase is synchronous so the DOM is
      never shown half-updated.

   Q: What is concurrent rendering?
   A: The ability (React 18+) to prepare UI updates in the background and
      interrupt them for urgent ones. Used via useTransition,
      useDeferredValue and Suspense.

   Q: useTransition vs useDeferredValue?
   A: useTransition wraps the STATE UPDATE you control and gives isPending.
      useDeferredValue wraps a VALUE (often from props or a controlled input)
      when you don't control the update.

   Q: Why does my component render / my effect run twice in development?
   A: StrictMode double-renders and mounts-unmounts-mounts effects in dev to
      catch impure renders and missing cleanups. It doesn't happen in production.
   ============================================================ */
