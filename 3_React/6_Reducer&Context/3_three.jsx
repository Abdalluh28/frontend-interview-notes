// Try it: paste a component into 0_playground/src/App.jsx
// 6_Reducer&Context 3 — Context + reducer, context re-render problem, optimizing context
// Docs: https://react.dev/learn/scaling-up-with-reducer-and-context | https://react.dev/reference/react/useContext#optimizing-re-renders-when-passing-objects-and-functions

import { createContext, useContext, useReducer, useState, useMemo, memo } from "react";

/* ============================================================
   CONTEXT + REDUCER = SIMPLE GLOBAL STATE

   - useReducer holds the state and the update logic
   - context delivers state and dispatch to any component
   Good enough for small/medium apps and for one feature's state.
   (Redux follows the same idea, with more tooling — 13_State_Management.)

   Best practice: TWO contexts, one for STATE and one for DISPATCH.
   dispatch never changes -> components that only dispatch (buttons, forms)
   never re-render when the state changes.
   ============================================================ */

const TasksContext = createContext(null);
const TasksDispatchContext = createContext(null);

function tasksReducer(tasks, action) {
  switch (action.type) {
    case "added":
      return [...tasks, { id: action.id, text: action.text, done: false }];
    case "toggled":
      return tasks.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case "deleted":
      return tasks.filter((t) => t.id !== action.id);
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

function TasksProvider({ children }) {
  const [tasks, dispatch] = useReducer(tasksReducer, []);
  return (
    <TasksContext value={tasks}>
      <TasksDispatchContext value={dispatch}>{children}</TasksDispatchContext>
    </TasksContext>
  );
}

const useTasks = () => useContext(TasksContext);
const useTasksDispatch = () => useContext(TasksDispatchContext);

function AddTask() {
  const dispatch = useTasksDispatch(); // only dispatch -> doesn't re-render on task changes
  const [text, setText] = useState("");
  console.log("render AddTask");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        dispatch({ type: "added", id: Date.now(), text }); // impure value created in the handler, not the reducer
        setText("");
      }}
    >
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button>Add</button>
    </form>
  );
}

function TaskList() {
  const tasks = useTasks();
  const dispatch = useTasksDispatch();
  console.log("render TaskList");

  return (
    <ul>
      {tasks.map((t) => (
        <li key={t.id}>
          <input type="checkbox" checked={t.done} onChange={() => dispatch({ type: "toggled", id: t.id })} />
          {t.text} <button onClick={() => dispatch({ type: "deleted", id: t.id })}>x</button>
        </li>
      ))}
    </ul>
  );
}

export function TasksApp() {
  return (
    <TasksProvider>
      <AddTask />
      <TaskList />
    </TasksProvider>
  );
}


/* ============================================================
   THE CONTEXT RE-RENDER PROBLEM

   When a provider's value changes, ALL consumers re-render — even if they
   only use a part of the value that didn't change. React.memo does NOT
   stop this: context updates go through memo.

   Worse, a NEW OBJECT on every provider render changes the value even when
   nothing inside changed:

       function Provider({ children }) {
         const [user, setUser] = useState(null);
         return <Ctx value={{ user, setUser }}>{children}</Ctx>;   // new object every render
       }

   If Provider re-renders for any reason (its parent rendered), all
   consumers re-render.
   ============================================================ */


/* ============================================================
   FIXES
   1. MEMOIZE the value:  const value = useMemo(() => ({ user, login }), [user]);
      (and useCallback for functions inside it)
   2. SPLIT contexts: state vs dispatch (above), or by update frequency
      (rarely-changing theme vs often-changing cart).
   3. Keep the provider's children stable: Provider({ children }) — `children`
      elements are created by the parent, so when only the provider's state
      changes, children that don't consume the context are NOT re-rendered.
   4. Move state DOWN: put the provider as low in the tree as possible.
   5. Many frequent updates + many consumers -> use a store with selectors
      (Zustand, Redux): components subscribe to only the slice they need.
   ============================================================ */

const CountContext = createContext(null);

function CountProvider({ children }) {
  const [count, setCount] = useState(0);
  const [, forceRender] = useState(0);

  const value = useMemo(() => ({ count, setCount }), [count]); // ✅ same object until count changes

  return (
    <CountContext value={value}>
      <button onClick={() => forceRender((n) => n + 1)}>re-render provider only</button>
      {children}
    </CountContext>
  );
}

const Display = memo(function Display() {
  const { count } = useContext(CountContext);
  console.log("render Display");
  return <p>count: {count}</p>;
});

const Unrelated = memo(function Unrelated() {
  console.log("render Unrelated"); // never logs after mount: not a consumer, and stable as children
  return <p>I don't use the context</p>;
});

export function OptimizedContextDemo() {
  return (
    <CountProvider>
      <Display />
      <Unrelated />
      <Incrementer />
    </CountProvider>
  );
}

function Incrementer() {
  const { setCount } = useContext(CountContext);
  return <button onClick={() => setCount((c) => c + 1)}>+1</button>;
}
/* Try: remove useMemo (value = { count, setCount }) and click
   "re-render provider only" -> Display re-renders even though count didn't change. */


/* ============================================================
   CONTEXT vs STATE LIBRARIES — QUICK GUIDE

   Context (+ reducer): low-frequency global data (auth, theme, locale),
                        one feature's state, small apps.
   Zustand / Redux:     large app state, frequent updates, many consumers,
                        need selectors, devtools, middleware.
   React Query:         anything that comes from the SERVER (14_React_Query).
                        Don't put API data in context by hand.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - memo doesn't block context updates.
   - Object/array/function values without useMemo -> consumers re-render on
     every provider render.
   - One huge context for the whole app -> one change re-renders everything.
   - Reading the context in the same component that provides it -> you get
     the outer value, not the one it's providing.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: How do you build global state without Redux?
   A: useReducer in a provider component + context to pass state and
      dispatch down, with custom hooks to consume them.

   Q: Why split state and dispatch into two contexts?
   A: dispatch never changes, so components that only dispatch don't
      re-render when the state changes.

   Q: What is the performance problem with Context?
   A: Every consumer re-renders when the value changes, even if it uses an
      unchanged part, and memo doesn't prevent it. A new object value each
      render makes it worse.

   Q: How do you optimize Context?
   A: Memoize the value, split contexts by concern/update frequency, keep
      providers low, pass children so non-consumers don't re-render, or use
      a selector-based store for frequent updates.

   Q: Context vs Redux/Zustand?
   A: Context is fine for rarely-changing data and small apps. Stores are
      better for large, frequently-updated state because components can
      subscribe to slices with selectors.
   ============================================================ */
