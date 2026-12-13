// Try it: paste a component into 0_playground/src/App.jsx
// 5_Refs 1 — useRef: a box that persists between renders without re-rendering
// Docs: https://react.dev/learn/referencing-values-with-refs | https://react.dev/reference/react/useRef

import { useState, useRef, useEffect } from "react";

/* ============================================================
   WHAT A REF IS

       const ref = useRef(initialValue);   // -> { current: initialValue }

   A ref is a plain, MUTABLE object that React keeps for you between renders
   (stored on the fiber, like state). You read/write ref.current directly.

   Two properties make it different from state:
   1. it PERSISTS across renders (a normal variable doesn't)
   2. changing ref.current does NOT trigger a re-render (state does)

   So a ref is for values the component needs to REMEMBER but that the UI
   does NOT display.
   ============================================================ */


/* ============================================================
   STATE vs REF vs VARIABLE

                     | persists between renders | re-renders on change | mutable
   ------------------|--------------------------|----------------------|----------
   normal variable   | ❌ (reset every render)   | ❌                   | ✅
   useState          | ✅                       | ✅                   | ❌ (setter)
   useRef            | ✅                       | ❌                   | ✅

   Also: state is a SNAPSHOT per render; ref.current is always the LATEST
   value (one shared box), even inside old closures.
   ============================================================ */


/* ============================================================
   USE CASES
   1. DOM elements: focus, scroll, measure, play video  (2_two.jsx)
   2. ids of timers/intervals/animation frames, so you can clear them later
   3. previous value of props/state
   4. "latest value" for callbacks that live long (intervals, listeners)
   5. instance-like values: a WebSocket, a third-party library object,
      "has this already run?" flags
   ============================================================ */

export function Stopwatch() {
  const [startTime, setStartTime] = useState(null);
  const [now, setNow] = useState(null);
  const intervalRef = useRef(null); // id is not shown -> ref, not state

  function handleStart() {
    setStartTime(Date.now());
    setNow(Date.now());
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => setNow(Date.now()), 10);
  }

  function handleStop() {
    clearInterval(intervalRef.current);
  }

  useEffect(() => () => clearInterval(intervalRef.current), []); // cleanup on unmount

  const seconds = startTime && now ? ((now - startTime) / 1000).toFixed(2) : "0.00";

  return (
    <>
      <h2>{seconds}s</h2>
      <button onClick={handleStart}>Start</button>
      <button onClick={handleStop}>Stop</button>
    </>
  );
}


/* ============================================================
   REF vs STATE — SEE THE DIFFERENCE
   ============================================================ */

export function RefVsStateDemo() {
  const [stateCount, setStateCount] = useState(0);
  const refCount = useRef(0);

  return (
    <>
      <button onClick={() => setStateCount((c) => c + 1)}>state: {stateCount}</button>
      <button
        onClick={() => {
          refCount.current++;
          console.log("ref:", refCount.current); // increases, screen doesn't update
        }}
      >
        ref: {refCount.current}
      </button>
      {/* click "ref" 3 times, then "state" once -> the ref button jumps to 3 */}
    </>
  );
}


/* ============================================================
   PREVIOUS VALUE & LATEST VALUE
   ============================================================ */

export function PreviousValue() {
  const [count, setCount] = useState(0);
  const prevRef = useRef(null);

  useEffect(() => {
    prevRef.current = count; // updated AFTER render -> during render it still holds the old one
  }, [count]);

  return (
    <button onClick={() => setCount((c) => c + 1)}>
      now {count}, before {prevRef.current ?? "-"}
    </button>
  );
}
// Note: reading a ref during render (like above) is allowed for this classic
// pattern, but react.dev recommends storing the previous value in STATE
// instead (update it during render when it differs). Refs read during render
// can be out of sync with what's on screen.

export function LatestValueDemo() {
  const [text, setText] = useState("");
  const textRef = useRef(text);
  textRef.current = text; // always the latest (writing in render: see GOTCHAS)

  function handleSend() {
    setTimeout(() => {
      console.log("state (snapshot):", text, "| ref (latest):", textRef.current);
    }, 3000); // type more during the 3 seconds to see the difference
  }

  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={handleSend}>Send in 3s</button>
    </>
  );
}


/* ============================================================
   RULES
   - Don't READ or WRITE ref.current during render, except:
       - lazy init:  if (ref.current === null) ref.current = new Thing();
       - the "latest value" pattern above (common, tolerated, but in
         React 19.2+ prefer useEffectEvent for callbacks)
     Rendering must be pure; refs mutated in render make results depend on
     how many times React rendered.
   - Read/write refs in EVENT HANDLERS and EFFECTS.
   - If the UI must show it -> it's state, not a ref.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - Showing ref.current in JSX -> screen doesn't update when it changes.
   - useRef(expensive()) runs expensive() every render (no lazy form like
     useState) -> use the `if (ref.current === null)` init pattern.
   - Using a ref to "fix" the double effect in StrictMode (didRun ref) hides
     a missing cleanup.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is useRef and how is it different from useState?
   A: A mutable { current } object that persists between renders. Changing it
      does not re-render. State persists too but re-renders on change and is
      a snapshot per render.

   Q: When should you use a ref instead of state?
   A: For values not shown in the UI: DOM nodes, timer ids, previous values,
      instances of external objects, latest-value boxes for callbacks.

   Q: Why not read or write refs during render?
   A: Render must be pure. A ref changed in render can make output depend on
      how many times React rendered, and it doesn't trigger updates anyway.

   Q: Why does ref.current inside a setTimeout show the latest value while
      state shows an old one?
   A: State in a closure is the snapshot of that render; the ref is one shared
      object whose current property is always the latest.
   ============================================================ */
