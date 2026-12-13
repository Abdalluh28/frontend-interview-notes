// Try it: paste a component into 0_playground/src/App.jsx
// 4_Effects 3 — Dependency problems: stale closures, infinite loops, objects & functions as deps
// Docs: https://react.dev/learn/removing-effect-dependencies | https://react.dev/learn/separating-events-from-effects

import { useState, useEffect, useCallback, useMemo } from "react";

/* ============================================================
   STALE CLOSURE

   An effect "sees" the props/state of the render it was created in.
   If you hide a dependency (e.g. [] while using `count`), the effect keeps
   the value from the FIRST render forever.
   ============================================================ */

export function StaleClosureBug() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(count + step); // ❌ count and step are frozen at 0 and 1
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <p>{count} (stuck at 1)</p>
      <button onClick={() => setStep((s) => s + 1)}>step {step}</button>
    </>
  );
}

/* FIXES — remove the dependency instead of lying about it:
   1. updater function -> no need to read `count`:
        setCount(c => c + step);   deps: [step]
   2. useReducer -> the effect only dispatches, the reducer reads the latest
      state & step:  dispatch({ type: "tick" });   deps: [] (dispatch is stable)
   3. useEffectEvent (stable in React 19.2) for "read latest value but don't
      re-run the effect when it changes":
        const onTick = useEffectEvent(() => setCount(c => c + step));
        useEffect(() => { const id = setInterval(onTick, 1000); ... }, []);
*/


/* ============================================================
   INFINITE LOOPS — 3 CLASSIC CAUSES

   1. setState in an effect with NO deps array:
        useEffect(() => { setX(x + 1); });           render -> effect -> setX -> render...

   2. setState of a value that is in the deps and always changes:
        useEffect(() => { setItems([...items, 1]); }, [items]);

   3. OBJECT / ARRAY / FUNCTION created during render used as a dependency:
        const options = { roomId };                   // new object EVERY render
        useEffect(() => connect(options), [options]); // Object.is -> always "changed"
      Runs on every render, and if the effect sets state -> infinite loop.
   ============================================================ */


/* ============================================================
   OBJECTS & FUNCTIONS AS DEPENDENCIES — FIXES (in order of preference)

   1. Move it INSIDE the effect (best): it's no longer a dependency.
   2. Move it OUTSIDE the component if it doesn't use props/state.
   3. Depend on PRIMITIVES instead of the object: [options.roomId]
   4. Memoize: useMemo for objects/arrays, useCallback for functions
      (last resort — it's more code and easy to break).
   ============================================================ */

function connect({ roomId, serverUrl }) {
  console.log("connect", roomId, serverUrl);
  return { disconnect: () => console.log("disconnect", roomId) };
}

const SERVER_URL = "wss://chat.example.com"; // fix 2: outside, never changes

export function ObjectDepsDemo() {
  const [roomId, setRoomId] = useState("general");
  const [message, setMessage] = useState("");

  // ❌ const options = { roomId, serverUrl: SERVER_URL };
  //    useEffect(() => {...connect(options)...}, [options]);  -> reconnects on EVERY keystroke

  useEffect(() => {
    const options = { roomId, serverUrl: SERVER_URL }; // ✅ fix 1: created inside
    const conn = connect(options);
    return () => conn.disconnect();
  }, [roomId]); // only a primitive dependency

  return (
    <>
      <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
        <option>general</option>
        <option>travel</option>
      </select>
      <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="typing doesn't reconnect" />
    </>
  );
}

// fix 4: when the function must be shared (used by an effect AND a button)
export function FunctionDepDemo({ userId = 1 }) {
  const [user, setUser] = useState(null);

  const loadUser = useCallback(async () => {
    await new Promise((r) => setTimeout(r, 300));
    setUser({ id: userId, name: "User " + userId });
  }, [userId]); // same function until userId changes

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const greeting = useMemo(() => ({ text: `Hi ${user?.name ?? ""}` }), [user]);

  return (
    <>
      <p>{greeting.text}</p>
      <button onClick={loadUser}>reload</button>
    </>
  );
}


/* ============================================================
   GOTCHAS
   - Disabling the exhaustive-deps lint rule almost always hides a bug.
   - A function prop from the parent (onChange) in deps changes every parent
     render unless the parent wraps it in useCallback -> or read it with
     useEffectEvent.
   - Object.is compares by reference: {} !== {}, [] !== [], fn !== fn.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is a stale closure in React?
   A: A function (effect, interval, handler) that captured props/state from
      an old render and keeps using those old values, usually because a
      dependency was left out.

   Q: How do you avoid stale state in setInterval inside useEffect?
   A: Use the updater form setX(prev => ...), or useReducer, or include the
      dependency and let the effect restart.

   Q: Why does my effect run on every render even with a deps array?
   A: A dependency is an object/array/function re-created every render, so
      the reference changes. Move it inside the effect, outside the
      component, depend on primitives, or memoize it.

   Q: What causes infinite loops with useEffect?
   A: Setting state that the effect depends on (or with no deps array), or a
      dependency that's a new object every render while the effect sets state.

   Q: When do you need useCallback for an effect?
   A: When a function is used both inside an effect and elsewhere (or passed
      as a prop) and listed as a dependency — to keep its identity stable.
   ============================================================ */
