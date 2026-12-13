// Try it: paste a component into 0_playground/src/App.jsx
// 4_Effects 1 — Side effects, useEffect anatomy, dependency array, effect lifecycle
// Docs: https://react.dev/learn/synchronizing-with-effects | https://react.dev/learn/lifecycle-of-reactive-effects

import { useState, useEffect } from "react";

/* ============================================================
   SIDE EFFECTS — WHERE DO THEY GO?

   Side effect = any interaction with the world OUTSIDE the component:
   fetching data, timers, subscriptions, changing document.title,
   localStorage, manually touching the DOM, analytics, WebSocket...

   Render must stay pure, so side effects can go in TWO places:

   1. EVENT HANDLERS (preferred): the effect is caused by a specific user
      action (click, submit, type). "Send the order WHEN the user clicks Buy".
   2. useEffect: the effect is caused by RENDERING itself — the component
      must stay SYNCHRONIZED with something outside while it is on screen.
      "While this chat room is shown, be connected to it."

   Question to ask: "Why does this code run?"
   - because the user did X           -> event handler
   - because the component is visible
     with these props/state            -> effect
   ============================================================ */


/* ============================================================
   ANATOMY

       useEffect(() => {
         // 1. effect: runs AFTER the commit and after the browser paints
         return () => {
           // 2. cleanup (optional): runs before the next effect and on unmount
         };
       }, [dep1, dep2]); // 3. dependency array

   Effects run after paint so they don't block the screen.
   (useLayoutEffect runs before paint — 3_How_React_Works/1)
   ============================================================ */


/* ============================================================
   THE DEPENDENCY ARRAY — 3 CASES

   useEffect(fn)            -> after EVERY render                 (rarely what you want)
   useEffect(fn, [])        -> only after the FIRST render (mount) + cleanup on unmount
   useEffect(fn, [a, b])    -> after mount + whenever a or b changed (Object.is)

   The deps array is NOT "when do I want this to run". It must list EVERY
   reactive value the effect USES: props, state, and anything computed from
   them inside the component. Lying about deps = stale values (bugs).
   The ESLint rule react-hooks/exhaustive-deps checks this for you.

   Values that are NOT reactive (don't need to be listed):
   - things outside the component (constants, imports)
   - setState functions and refs (stable identity)
   ============================================================ */

export function TitleDemo() {
  const [count, setCount] = useState(0);
  const [other, setOther] = useState(0);

  useEffect(() => {
    console.log("sync title with count:", count);
    document.title = `Clicked ${count} times`;
  }, [count]); // runs on mount and when count changes, NOT when `other` changes

  return (
    <>
      <button onClick={() => setCount((c) => c + 1)}>count {count}</button>
      <button onClick={() => setOther((o) => o + 1)}>other {other}</button>
    </>
  );
}


/* ============================================================
   THINK IN SYNCHRONIZATION, NOT LIFECYCLE

   Class components thought in lifecycle methods:
   componentDidMount / componentDidUpdate / componentWillUnmount.

   An effect is different: it describes how to START synchronizing with
   something and how to STOP. React starts/stops it as many times as needed:

       roomId = "general"  -> connect("general")
       roomId -> "travel"  -> disconnect("general"), connect("travel")
       unmount             -> disconnect("travel")

   Each effect should do ONE synchronization job. Two unrelated jobs ->
   two separate useEffect calls.

   Rough mapping (useful when reading old class-component code):
       componentDidMount     ≈ useEffect(fn, [])
       componentDidUpdate    ≈ useEffect(fn, [deps])
       componentWillUnmount  ≈ the cleanup function
   ============================================================ */

function ChatRoom({ roomId }) {
  useEffect(() => {
    console.log(`✅ connect to ${roomId}`);
    return () => console.log(`❌ disconnect from ${roomId}`);
  }, [roomId]);

  return <h3>Room: {roomId}</h3>;
}

export function ChatDemo() {
  const [roomId, setRoomId] = useState("general");
  const [show, setShow] = useState(true);

  return (
    <>
      <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
        <option>general</option>
        <option>travel</option>
        <option>music</option>
      </select>
      <button onClick={() => setShow((s) => !s)}>{show ? "close" : "open"} chat</button>
      {show && <ChatRoom roomId={roomId} />}
    </>
  );
}


/* ============================================================
   GOTCHAS
   - useEffect(async () => ...) ❌ an async function returns a Promise, but the
     effect must return nothing or a cleanup function.
     -> define an async function INSIDE and call it.
   - Missing deps -> effect uses old values. Adding deps "makes it run too
     much" -> the fix is usually restructuring, not removing deps (3_three.jsx).
   - setState inside an effect without deps -> infinite loop.
   - Effects don't run on the server (SSR).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is a side effect? Where should it go?
   A: Anything that touches the outside world. In an event handler if it's
      caused by a user action; in useEffect if the component must stay in sync
      with an external system while rendered.

   Q: When does useEffect run?
   A: After the render is committed and the browser has painted. Then again
      after renders where a dependency changed. Cleanup runs before the next
      run and on unmount.

   Q: What are the three forms of the dependency array?
   A: No array: after every render. []: only on mount (cleanup on unmount).
      [a, b]: on mount and when a or b change.

   Q: What should be in the dependency array?
   A: Every reactive value used inside the effect (props, state, values
      derived from them). Setters and refs are stable and can be omitted.

   Q: How do lifecycle methods map to hooks?
   A: didMount ≈ effect with [], didUpdate ≈ effect with deps, willUnmount ≈
      cleanup. But effects are better understood as start/stop synchronization.

   Q: Why can't the effect callback be async?
   A: It would return a Promise; React expects undefined or a cleanup function.
   ============================================================ */
