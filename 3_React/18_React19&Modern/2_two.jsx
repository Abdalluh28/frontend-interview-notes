// Try it: import a demo into 0_playground/src/App.jsx
// 18_React19&Modern 2 — React 19.2 & 19.3: <Activity>, useEffectEvent, <ViewTransition>, Fragment refs, and what's next
// Docs: https://react.dev/blog/2025/10/01/react-19-2 | https://react.dev/blog/2026/09/09/react-19-3 | https://react.dev/reference/react/Activity

import { Activity, useEffectEvent, ViewTransition, startTransition, addTransitionType, Fragment, useEffect, useRef, useState } from "react";

/* ============================================================
   <Activity> (19.2) — HIDE UI WITHOUT LOSING ITS STATE

       <Activity mode={isVisible ? "visible" : "hidden"}>
         <Page />
       </Activity>

   Before: {isVisible && <Page />} -> hiding UNMOUNTS it: state, scroll,
   typed text are lost; showing again remounts and refetches.
   With mode="hidden":
   - the children stay mounted, STATE IS KEPT (typed inputs, scroll position)
   - they're hidden with display: none
   - their EFFECTS ARE CLEANED UP (subscriptions/timers stop) and re-created
     when visible again
   - React can pre-render hidden content at low priority (prepare the next
     tab/page in the background)
   Use for: tabs, back navigation, sidebars, wizards, pre-rendering likely
   next screens.
   ============================================================ */

function Draft({ name }) {
  const [text, setText] = useState("");
  useEffect(() => {
    console.log(`▶ ${name} effects on`);
    return () => console.log(`⏸ ${name} effects off`);
  }, [name]);
  return <textarea placeholder={`Type in ${name}, switch tabs, come back`} value={text} onChange={(e) => setText(e.target.value)} />;
}

export function ActivityDemo() {
  const [tab, setTab] = useState("A");
  return (
    <div>
      <button onClick={() => setTab("A")}>Tab A</button>
      <button onClick={() => setTab("B")}>Tab B</button>
      <p><b>With Activity</b> (text survives):</p>
      <Activity mode={tab === "A" ? "visible" : "hidden"}><Draft name="Activity A" /></Activity>
      <Activity mode={tab === "B" ? "visible" : "hidden"}><Draft name="Activity B" /></Activity>
      <p><b>With &&</b> (text is lost):</p>
      {tab === "A" && <Draft name="Plain A" />}
      {tab === "B" && <Draft name="Plain B" />}
    </div>
  );
}


/* ============================================================
   useEffectEvent (19.2) — "READ THE LATEST VALUE, BUT DON'T RE-RUN"

   Problem (4_Effects/3): an effect needs a value only to READ it inside a
   callback, but listing it as a dependency re-runs the whole effect
   (reconnects, restarts timers) every time it changes.

       const onConnected = useEffectEvent(() => {
         showToast(`Connected to ${roomId}`, theme);   // always the LATEST theme
       });
       useEffect(() => {
         const conn = connect(roomId);
         conn.on("connected", () => onConnected());
         return () => conn.disconnect();
       }, [roomId]);   // theme NOT a dependency; onConnected is never listed

   Rules: call Effect Events only from inside effects; don't pass them to
   other components; don't use them to hide real dependencies.
   It replaces the "latest ref" trick (5_Refs/1, 8_Custom_Hooks&Patterns/1).
   ============================================================ */

export function TickerDemo() {
  const [step, setStep] = useState(1);
  const [count, setCount] = useState(0);
  const [restarts, setRestarts] = useState(0);

  const onTick = useEffectEvent(() => {
    setCount((c) => c + step); // reads the latest step
  });

  useEffect(() => {
    setRestarts((r) => r + 1);
    const id = setInterval(() => onTick(), 1000);
    return () => clearInterval(id);
  }, []); // the interval is created once and never restarted

  return (
    <div>
      <p>count: {count} — interval (re)started {restarts}x {/* 2x in dev = StrictMode, then never again */}</p>
      <button onClick={() => setStep((s) => s + 1)}>step: {step}</button>
    </div>
  );
}


/* ============================================================
   <ViewTransition> (stable in 19.3) — ANIMATE UI CHANGES

   Wraps the browser's View Transition API. When an update happens inside a
   TRANSITION (startTransition, useDeferredValue, Suspense reveal, router
   navigations), elements inside <ViewTransition> animate:
   - enter / exit (mount, unmount)
   - update (content or size changes)
   - shared element: same `name` on an element that unmounts and another
     that mounts -> it morphs from one to the other (list -> detail)

       <ViewTransition enter="slide-in" exit="fade-out">  // CSS classes
         <Panel />
       </ViewTransition>

   addTransitionType("next") inside startTransition lets you choose a
   different animation per reason (forward vs back).
   Updates OUTSIDE a transition (a plain setState) don't animate.
   Styling: ::view-transition-old(...) / ::view-transition-new(...) in CSS.
   ============================================================ */

const CARDS = ["🍎 Apples", "🥭 Mango", "🍅 Tomato"];

export function ViewTransitionDemo() {
  const [index, setIndex] = useState(0);
  const [showDetails, setShowDetails] = useState(false);

  function next() {
    startTransition(() => {
      addTransitionType("next");
      setIndex((i) => (i + 1) % CARDS.length);
    });
  }

  return (
    <div>
      <button onClick={next}>Next card (animated)</button>
      <button onClick={() => setIndex((i) => (i + 1) % CARDS.length)}>Next card (no transition)</button>
      <button onClick={() => startTransition(() => setShowDetails((s) => !s))}>Toggle details</button>
      <ViewTransition key={index}>
        <h3 style={{ fontSize: 32 }}>{CARDS[index]}</h3> {/* key change = exit old + enter new -> cross-fade */}
      </ViewTransition>
      {showDetails && (
        <ViewTransition>
          <p style={{ background: "#eef", padding: 8 }}>Details appear with the default cross-fade</p>
        </ViewTransition>
      )}
    </div>
  );
}
// Works in browsers with the View Transition API (Chrome, Edge, Safari 18+, recent Firefox);
// elsewhere the update just happens without animation.


/* ============================================================
   FRAGMENT REFS (stable in 19.3)

   <Fragment ref={ref}> gives a FragmentInstance that acts on ALL the
   fragment's child DOM nodes, without adding a wrapper <div>:
   - addEventListener / removeEventListener on every child
   - observeUsing(intersectionObserver | resizeObserver)
   - focus() (first focusable child), focusLast(), blur()
   - getClientRects(), scrollIntoView()
   Useful for libraries and layout-sensitive components (tables, flex/grid
   children) where a wrapper element would break the markup/CSS.
   ============================================================ */

export function FragmentRefDemo() {
  const fragmentRef = useRef(null);
  const [clicks, setClicks] = useState(0);

  useEffect(() => {
    const fragment = fragmentRef.current;
    const onClick = () => setClicks((c) => c + 1);
    fragment.addEventListener("click", onClick); // attached to EVERY child
    return () => fragment.removeEventListener("click", onClick);
  }, []);

  return (
    <div style={{ display: "flex", gap: 8 }}>
      <Fragment ref={fragmentRef}>
        <button>One</button>
        <button>Two</button>
        <button>Three</button>
      </Fragment>
      <button onClick={() => fragmentRef.current.focus()}>Focus first</button>
      <span>clicks inside fragment: {clicks}</span>
    </div>
  );
}


/* ============================================================
   OTHER RECENT ADDITIONS (know they exist)
   - 19.2: cacheSignal() (server: know when a cache() lifetime ended to abort
     work), Partial Pre-rendering APIs (prerender + resume), "Performance
     tracks" for React in the browser's Performance panel, batched Suspense
     reveals during SSR, eslint-plugin-react-hooks v6 (flat config, compiler rules)
   - 19.3: browser() in react-dom to mark client-only rendering for SSR
     (check the docs for its release status), Trusted Types support, Context
     rendered directly from Server Components, new DOM events (fullscreen),
     submitter on form submit events
   - React Compiler 1.0 (Oct 2025): automatic memoization (7_Performance/3)
   ============================================================ */


/* ============================================================
   STAYING UP TO DATE
   - react.dev/blog (official), the release posts for every minor version
   - "This Week in React" newsletter
   - Next.js / React Router / TanStack release notes for the ecosystem
   - When a tutorial disagrees with the docs, check WHICH version it targets.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - <Activity mode="hidden"> keeps memory (state, DOM) alive; don't hide
     dozens of heavy screens.
   - Effects in hidden Activity are cleaned up -> code that assumes
     "mounted = effects running" must handle that.
   - useEffectEvent functions called from render or passed as props -> lint
     error; they're only for effects.
   - ViewTransition with a plain setState -> no animation (needs a transition).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What does <Activity> solve?
   A: Hiding UI without unmounting it: state and DOM are kept, effects are
      paused (cleaned up) while hidden, and hidden content can be pre-rendered.

   Q: What is useEffectEvent for?
   A: Reading the latest props/state from inside an effect's callback
      without making them dependencies, so the effect doesn't re-run.

   Q: How do View Transitions work in React 19.3?
   A: Wrap elements in <ViewTransition>; updates inside a transition animate
      enter/exit/update using the browser's View Transition API; matching
      names create shared-element animations.

   Q: What are Fragment refs?
   A: A ref on <Fragment> that lets you add listeners, observers and focus
      across all its child nodes without a wrapper element.
   ============================================================ */
