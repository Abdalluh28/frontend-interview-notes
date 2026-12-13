// Try it: paste a component into 0_playground/src/App.jsx
// 2_State 2 — Lifting state up, derived state, where state should live, structuring state
// Docs: https://react.dev/learn/sharing-state-between-components | https://react.dev/learn/choosing-the-state-structure

import { useState } from "react";

/* ============================================================
   WHERE SHOULD STATE LIVE? (Jonas' decision flow)

   1. Does a single component need it?        -> local state in that component
   2. Does a child need it too?               -> pass it down as props
   3. Do SIBLINGS (or a parent) need it?      -> LIFT it to the closest common parent
   4. Is it needed almost everywhere / deep?  -> Context, or a state library
   5. Is it data from the server?             -> server state tool (React Query)
   6. Should it survive a refresh / be shared by link? -> the URL (search params)

   Keep state as LOW as possible (close to where it's used) and only lift it
   when you have to. Higher state = more components re-render.
   ============================================================ */


/* ============================================================
   LIFTING STATE UP

   Two siblings need the same data -> move the state to their closest
   common parent, pass the VALUE down as props, and pass a FUNCTION down
   so the child can request changes ("child-to-parent communication").

   Result: one SINGLE SOURCE OF TRUTH.
   ============================================================ */

function Form({ onAdd }) {
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!text) return;
    onAdd({ id: Date.now(), text, packed: false }); // ask the parent to update
    setText("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button>Add</button>
    </form>
  );
}

function PackingList({ items, onToggle }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <input type="checkbox" checked={item.packed} onChange={() => onToggle(item.id)} />
          {item.text}
        </li>
      ))}
    </ul>
  );
}

function Stats({ items }) {
  // DERIVED state: computed from `items`, not stored separately
  const total = items.length;
  const packed = items.filter((i) => i.packed).length;
  const percent = total ? Math.round((packed / total) * 100) : 0;

  return <p>{packed}/{total} packed ({percent}%)</p>;
}

export function TravelList() {
  const [items, setItems] = useState([]); // lifted: Form, PackingList and Stats all need it

  const handleAdd = (item) => setItems((prev) => [...prev, item]);
  const handleToggle = (id) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, packed: !i.packed } : i)));

  return (
    <>
      <Form onAdd={handleAdd} />
      <PackingList items={items} onToggle={handleToggle} />
      <Stats items={items} />
    </>
  );
}


/* ============================================================
   DERIVED STATE

   If a value can be CALCULATED from existing props/state, DON'T put it in
   state. Compute it during render.

       const [items, setItems] = useState([]);
       const [count, setCount] = useState(0);     ❌ must be kept in sync by hand
       const count = items.length;                 ✅ always correct

   Why: duplicated state gets out of sync (bugs), and every update needs two
   setters (extra renders). Computing during render is cheap; if it's truly
   expensive -> useMemo (7_Performance).
   ============================================================ */


/* ============================================================
   PRINCIPLES FOR STRUCTURING STATE (react.dev)

   1. Group related state: x and y that always change together -> one object
      { x, y }. Unrelated values -> separate useState.
   2. Avoid contradictions: isSending + isSent can both be true by mistake
      -> one `status`: "typing" | "sending" | "sent".
   3. Avoid redundant state: anything you can derive (see above).
   4. Avoid duplication: don't store the selected OBJECT, store its ID
          const [selectedId, setSelectedId] = useState(null);
          const selected = items.find(i => i.id === selectedId);
      Otherwise editing the item in `items` won't update `selected`.
   5. Avoid deep nesting: flatten (normalize) data when updates get painful.
   ============================================================ */


/* ============================================================
   ANTI-PATTERN: MIRRORING PROPS IN STATE

       function Message({ color }) {
         const [c, setC] = useState(color);  ❌ only reads `color` on mount
       }

   When the parent changes `color`, `c` stays old.
   Fixes:
   - just use the prop directly (most cases)
   - if you really want an editable copy that resets when an input changes,
     give the component a key: <EditForm key={user.id} user={user} />
   - if the prop is only an initial value, name it so: initialColor
   ============================================================ */


/* ============================================================
   GOTCHAS
   - Lifting state too high -> the whole app re-renders on every keystroke.
   - Storing filtered/sorted lists in state -> out of sync. Derive them.
   - Storing a selected object instead of its id -> stale copy.
   - Child calling the parent's setter directly is fine, but passing a named
     handler (onAdd) keeps the child independent of the parent's state shape.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What does "lifting state up" mean?
   A: Moving state to the closest common parent of the components that need
      it, then passing the value down and a setter/handler down as props.

   Q: What is derived state? Why prefer it?
   A: A value computed from existing state/props during render instead of
      being stored. It can't get out of sync and avoids extra renders.

   Q: How do you decide where to put state?
   A: As local as possible. Lift to the common parent when siblings need it.
      Use context/state library for global UI state, React Query for server
      state, and the URL for shareable state.

   Q: What's wrong with useState(props.value)?
   A: The prop is only read on mount; later changes are ignored. Use the prop
      directly, or reset the component with a key.

   Q: How does a child update the parent's state?
   A: The parent passes a function as a prop; the child calls it.
   ============================================================ */
