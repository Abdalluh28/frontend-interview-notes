// Try it: paste a component into 0_playground/src/App.jsx
// 3_How_React_Works 3 — State updates: snapshot, batching, updater functions, flushSync
// Docs: https://react.dev/learn/state-as-a-snapshot | https://react.dev/learn/queueing-a-series-of-state-updates

import { useState } from "react";
import { flushSync } from "react-dom";

/* ============================================================
   STATE IS A SNAPSHOT

   Each render has its OWN props, state and event handlers, frozen at the
   moment of that render (thanks to closures).
   setCount(...) does NOT change `count` in the current render.
   It asks React for a NEW render where count will have the new value.

   So "setState is async" is not exactly right. More precise:
   - the update is QUEUED, the re-render happens later (after the handler finishes)
   - the variable in the current render NEVER changes, it's a const
   ============================================================ */

export function SnapshotDemo() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
    console.log(count); // still 0 — this render's snapshot

    setTimeout(() => {
      console.log(count); // STILL 0 after 1s — the closure captured this render
    }, 1000);
  }

  return <button onClick={handleClick}>{count}</button>;
}


/* ============================================================
   BATCHING

   Several state updates in the same event are grouped into ONE re-render.
   Why: performance (one render instead of N) and no half-updated UI.

   - React 17 and before: batched ONLY inside React event handlers.
     Updates in setTimeout, promises, fetch.then, native listeners
     caused one render EACH.
   - React 18+: AUTOMATIC BATCHING everywhere (timeouts, promises, native
     events...), as long as you use createRoot.
   ============================================================ */

export function BatchingDemo() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  console.log("render", a, b); // one log per click, not two

  async function handleClick() {
    await new Promise((r) => setTimeout(r, 300));
    setA((x) => x + 1);
    setB((x) => x + 1); // React 18: still ONE render, even after await
  }

  return <button onClick={handleClick}>a={a} b={b}</button>;
}


/* ============================================================
   THE +3 PROBLEM & UPDATER FUNCTIONS

   setCount(count + 1) three times -> +1, not +3.
   All three read the same snapshot (count = 0): "set to 1" three times.

   Updater function: setCount(c => c + 1)
   React puts the functions in a QUEUE and runs them in order during the
   next render, each one receiving the result of the previous one.

   Rule: if the new state depends on the previous state, use the updater.
   Convention: name the parameter after the state's first letter (c, n, prev).
   ============================================================ */

export function QueueDemo() {
  const [count, setCount] = useState(0);

  return (
    <>
      <button onClick={() => { setCount(count + 1); setCount(count + 1); setCount(count + 1); }}>
        +3 with values ❌ ({count})
      </button>
      <button onClick={() => { setCount((c) => c + 1); setCount((c) => c + 1); setCount((c) => c + 1); }}>
        +3 with updaters ✅ ({count})
      </button>
      <button onClick={() => { setCount(count + 5); setCount((c) => c + 1); }}>
        replace then update ({count}) {/* queue: "replace with count+5", then "c => c + 1" -> +6 */}
      </button>
    </>
  );
}


/* ============================================================
   OBJECTS & ARRAYS: NEVER MUTATE STATE

   React decides if state changed with Object.is(old, new) — a REFERENCE check.
   Mutating keeps the same reference -> React thinks nothing changed -> no
   re-render (or bugs later).

       user.name = "Ali"; setUser(user);         ❌ same object
       setUser({ ...user, name: "Ali" });         ✅ new object

       items.push(x); setItems(items);            ❌
       setItems([...items, x]);                   ✅ add
       setItems(items.filter(i => i.id !== id));  ✅ remove
       setItems(items.map(i => i.id === id ? { ...i, done: true } : i)); ✅ update
   ============================================================ */


/* ============================================================
   flushSync — OPTING OUT OF BATCHING (rare)

   Forces React to apply the update and update the DOM IMMEDIATELY, inside
   the callback. Use it only when the next line needs the updated DOM,
   e.g. scroll to a just-added item. It hurts performance, so it's rare.
   ============================================================ */

export function FlushSyncDemo() {
  const [items, setItems] = useState(["a", "b"]);

  function add() {
    flushSync(() => {
      setItems((prev) => [...prev, "item " + prev.length]);
    });
    // DOM already has the new <li> here
    document.getElementById("list").lastElementChild.scrollIntoView();
  }

  return (
    <>
      <button onClick={add}>Add & scroll</button>
      <ul id="list" style={{ height: 80, overflow: "auto" }}>
        {items.map((i) => <li key={i}>{i}</li>)}
      </ul>
    </>
  );
}


/* ============================================================
   GOTCHAS
   - Reading state right after setState gives the OLD value. If you need the
     new value, compute it in a variable first: const next = count + 1;
     setCount(next); use(next);
   - Stale closures: setInterval / setTimeout / effects with an old snapshot ->
     use updater functions or the correct dependencies (4_Effects).
   - Mutating objects/arrays -> no re-render.
   - Setting the same value -> React bails out (no re-render of children).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Is setState synchronous or asynchronous?
   A: The update is queued and the re-render happens later, after the event
      handler. The state variable in the current render never changes — each
      render has its own snapshot of state.

   Q: What is batching? What changed in React 18?
   A: Grouping multiple state updates into a single re-render. Before 18 it
      only happened in React event handlers; since 18 (createRoot) it happens
      everywhere: timeouts, promises, native events.

   Q: Why does calling setCount(count + 1) three times only add 1?
   A: All three use the same snapshot value. Use the updater form
      setCount(c => c + 1) so each call gets the latest queued value.

   Q: Why must state be immutable?
   A: React compares old and new state by reference (Object.is). Mutating
      keeps the same reference, so React may skip the re-render.

   Q: What is flushSync?
   A: A react-dom function that forces a state update to be committed to the
      DOM synchronously. Used rarely, e.g. to scroll to a new element.
   ============================================================ */
