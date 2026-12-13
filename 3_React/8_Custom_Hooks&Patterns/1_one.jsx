// Try it: paste a component into 0_playground/src/App.jsx
// 8_Custom_Hooks&Patterns 1 — Custom hooks
// Docs: https://react.dev/learn/reusing-logic-with-custom-hooks

import { useState, useEffect, useRef, useCallback } from "react";

/* ============================================================
   WHAT A CUSTOM HOOK IS

   A normal JavaScript function whose name starts with "use" and that
   CALLS OTHER HOOKS. It lets you reuse STATEFUL LOGIC between components.

   - components reuse UI; custom hooks reuse LOGIC (no JSX returned)
   - if a function doesn't call any hook, it's a normal utility function,
     don't name it useX
   - the "use" prefix is required: it tells React (and the lint rule) that
     the Rules of Hooks apply inside it

   🔥 Custom hooks share LOGIC, NOT STATE.
   Two components calling useToggle() get two completely independent states.
   Calling a custom hook = pasting its body into the component.
   To share the same state -> lift it up / context / a store.
   ============================================================ */


/* ============================================================
   WHEN TO EXTRACT ONE
   - the same useState + useEffect combo appears in 2+ components
   - a component is cluttered with low-level details (listeners, timers,
     fetching) and you want it to read like intent:
         const isOnline = useOnlineStatus();
   - you want to hide an effect behind a clear name (less raw useEffect in
     components = fewer bugs)

   Design tips:
   - name by PURPOSE (useChatRoom, useLocalStorageState), not by lifecycle
     (❌ useMount, ❌ useEffectOnce)
   - return an ARRAY for 1–2 values the caller will rename
     ([value, setValue] like useState), an OBJECT for more ({ data, isLoading, error })
   - accept options as an object when there are many parameters
   ============================================================ */


// 1. useToggle — the smallest useful hook
export function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((v) => !v), []); // stable, safe for memo children/effects
  return [on, toggle];
}


// 2. useLocalStorageState — useState that survives refresh
export function useLocalStorageState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value)); // sync with an external system -> effect is right
  }, [key, value]);

  return [value, setValue]; // same API as useState
}


// 3. useFetch — the effect from 4_Effects/2 packaged (learning only: use React Query in real apps)
export function useFetch(url) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((json) => {
        setData(json);
        setIsLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message);
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [url]);

  return { data, isLoading, error };
}


// 4. useOutsideClick — close dropdowns/modals when clicking outside
export function useOutsideClick(handler, listenCapturing = true) {
  const ref = useRef(null);
  const handlerRef = useRef(handler);
  handlerRef.current = handler; // latest handler without re-subscribing (5_Refs/1)

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) handlerRef.current();
    }
    document.addEventListener("click", handleClick, listenCapturing);
    return () => document.removeEventListener("click", handleClick, listenCapturing);
  }, [listenCapturing]);

  return ref; // the caller attaches it: <div ref={ref}>
}


// 5. useKey — run something when a key is pressed
export function useKey(key, action) {
  const actionRef = useRef(action);
  actionRef.current = action;

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key.toLowerCase() === key.toLowerCase()) actionRef.current(e);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [key]);
}


/* ============================================================
   USING THEM — components read like a description of WHAT they do
   ============================================================ */

export function HooksDemo() {
  const [isOpen, toggleOpen] = useToggle(false);
  const [name, setName] = useLocalStorageState("demo-name", "");
  const { data: post, isLoading, error } = useFetch("https://jsonplaceholder.typicode.com/posts/1");
  const dropdownRef = useOutsideClick(() => isOpen && toggleOpen());
  useKey("Escape", () => isOpen && toggleOpen());

  return (
    <div>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="saved after refresh" />

      <div ref={dropdownRef} style={{ display: "inline-block", position: "relative" }}>
        <button onClick={toggleOpen}>Menu</button>
        {isOpen && (
          <ul style={{ position: "absolute", background: "#fff", border: "1px solid #ccc" }}>
            <li>Profile</li>
            <li>Logout</li>
          </ul>
        )}
      </div>

      {isLoading && <p>Loading post...</p>}
      {error && <p>⛔ {error}</p>}
      {post && <p>📄 {post.title}</p>}
    </div>
  );
}

export function IndependentState() {
  const [a, toggleA] = useToggle();
  const [b, toggleB] = useToggle();
  // same hook, two separate states
  return (
    <>
      <button onClick={toggleA}>A: {String(a)}</button>
      <button onClick={toggleB}>B: {String(b)}</button>
    </>
  );
}


/* ============================================================
   GOTCHAS
   - A custom hook that returns a new object/function every render breaks
     memo and effects in the caller -> wrap returned functions in useCallback,
     and objects in useMemo when they're used as dependencies.
   - Every component that calls the hook re-renders when the hook's state
     changes (it's the component's own state).
   - Hooks inside a custom hook follow the same rules: top level, no conditions.
   - Don't make a hook for everything; a plain function is fine if no hooks
     are involved.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is a custom hook?
   A: A function starting with "use" that calls other hooks, used to reuse
      stateful logic between components.

   Q: Do two components using the same custom hook share state?
   A: No. Each call has its own state. Custom hooks share logic, not state.

   Q: Why must custom hooks start with "use"?
   A: So React's lint rules know the Rules of Hooks apply and can check them;
      it also tells readers the function may hold state/effects.

   Q: Array or object return value?
   A: Array for one or two values the caller will name (like useState);
      object for several named values.

   Q: Give examples of custom hooks you've written.
   A: useLocalStorageState, useDebounce, useOutsideClick, useKey,
      useMediaQuery, useFetch (or wrappers around React Query like useOrders).
   ============================================================ */
