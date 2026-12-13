// Try it: paste a component into 0_playground/src/App.jsx
// 2_State 1 — useState, rules of hooks, how React stores state
// Docs: https://react.dev/learn/state-a-components-memory | https://react.dev/reference/rules/rules-of-hooks

import { useState } from "react";

/* ============================================================
   WHY STATE EXISTS

   A normal variable can't drive the UI:
   1. it is re-created on every render (the function runs again -> let x = 0 again)
   2. changing it doesn't tell React to re-render

   State = data a component REMEMBERS between renders and that, when updated,
   makes React re-render. useState gives you both:

       const [value, setValue] = useState(initialValue);

   - value: the state for THIS render (snapshot, see 3_How_React_Works/3)
   - setValue: asks React for a re-render with a new value
   - initialValue is used ONLY on the first render (mount); ignored afterwards
   ============================================================ */

export function VariableVsState() {
  let clicksVar = 0; // reset to 0 on every render
  const [clicks, setClicks] = useState(0);

  return (
    <>
      <button onClick={() => { clicksVar++; console.log("var:", clicksVar); }}>
        variable: {clicksVar} {/* logs 1 every time, screen never changes */}
      </button>
      <button onClick={() => setClicks(clicks + 1)}>state: {clicks}</button>
    </>
  );
}


/* ============================================================
   HOW REACT STORES STATE — WHY HOOKS HAVE RULES

   State is NOT stored inside your function. React stores it on the
   component's FIBER (3_How_React_Works/4) as a LIST of hooks, in CALL ORDER:

       function Form() {
         const [name, setName] = useState("");   // hook #1
         const [age, setAge] = useState(0);      // hook #2
         useEffect(...);                          // hook #3
       }

   React has no names for them — on each render it just reads hook #1, #2, #3.
   So the call order must be IDENTICAL on every render.

   RULES OF HOOKS
   1. Only call hooks at the TOP LEVEL: not in if, loops, nested functions,
      or after an early return.
   2. Only call hooks from React function components or custom hooks
      (functions whose name starts with "use").
   (`use()` from React 19 is the one exception: it can be called conditionally.)

       if (isLoggedIn) { const [x] = useState(0); }  ❌ order changes -> wrong state
       const [x] = useState(0); if (!isLoggedIn) ... ✅
   ============================================================ */


/* ============================================================
   LAZY INITIAL STATE

       useState(expensive())     -> expensive() runs on EVERY render
                                    (result ignored after the first one)
       useState(() => expensive()) -> runs ONLY on the first render

   Classic use: reading localStorage.
   ============================================================ */

export function LazyInitDemo() {
  const [notes, setNotes] = useState(() => {
    console.log("reading localStorage (only once)");
    return JSON.parse(localStorage.getItem("notes") ?? "[]");
  });

  function add() {
    const next = [...notes, "note " + notes.length];
    setNotes(next);
    localStorage.setItem("notes", JSON.stringify(next));
  }

  return <button onClick={add}>{notes.length} notes</button>;
}


/* ============================================================
   STATE IS LOCAL & PRIVATE PER INSTANCE

   <Counter /> <Counter /> -> two independent states.
   The parent can't read a child's state. To share it -> lift it up (2_two.jsx).
   ============================================================ */


/* ============================================================
   STATE vs REF vs VARIABLE vs DERIVED — WHAT TO USE

   - Should the UI change when it changes?          -> state
   - Need to remember it but the UI doesn't show it
     (timer id, previous value, DOM node)?          -> useRef (5_Refs)
   - Can it be CALCULATED from props/other state?   -> plain variable in render
                                                       (derived state, 2_two.jsx)
   - Is it a constant that never changes?           -> outside the component
   ============================================================ */


/* ============================================================
   GOTCHAS
   - useState(props.value) copies the prop ONCE. Later prop changes are
     ignored -> the "state mirrors props" bug (2_two.jsx).
   - Storing a function in state: useState(fn) treats fn as an initializer!
     Use useState(() => fn) and setFn(() => newFn).
   - Hooks after an early return -> "Rendered fewer hooks than expected".
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Why can't a normal variable replace state?
   A: It is re-created every render and changing it doesn't trigger a
      re-render. State persists between renders and its setter re-renders.

   Q: What are the rules of hooks and why do they exist?
   A: Call hooks only at the top level and only from components or custom
      hooks. React identifies hooks by call order (a list on the fiber), so
      the order must be the same on every render.

   Q: Where does React store state?
   A: On the component's fiber, as a list of hooks in call order — not in
      the function itself.

   Q: What is lazy initialization?
   A: Passing a function to useState so the expensive initial value is
      computed only on the first render.

   Q: When does the initial value passed to useState get used?
   A: Only on mount. On later renders it's ignored.
   ============================================================ */
