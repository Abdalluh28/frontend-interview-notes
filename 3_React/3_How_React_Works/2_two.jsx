// Try it: paste a component into 0_playground/src/App.jsx
// 3_How_React_Works 2 — Reconciliation, diffing rules, keys, resetting state
// Docs: https://react.dev/learn/preserving-and-resetting-state

import { useState } from "react";

/* ============================================================
   RECONCILIATION

   After rendering, React has the OLD tree and the NEW tree and must decide
   the minimum DOM changes. Comparing two trees perfectly is O(n³),
   way too slow. So React uses a HEURISTIC diffing algorithm, O(n),
   based on two assumptions:

   1. Two elements of DIFFERENT TYPES produce different trees.
   2. Elements with a STABLE KEY stay the same across renders.

   React compares the trees level by level, position by position.
   ============================================================ */


/* ============================================================
   RULE 1: SAME POSITION, DIFFERENT TYPE -> DESTROY AND REBUILD

   <div><Counter /></div>   ->   <section><Counter /></section>

   - the old element and its WHOLE SUBTREE are removed from the DOM
   - all component instances inside are unmounted -> STATE IS LOST
   - the new tree is built from scratch (mount)
   Same for components: <Counter /> -> <Timer /> at the same position.
   ============================================================ */

function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}

export function DifferentTypeDemo() {
  const [boxed, setBoxed] = useState(false);
  return (
    <>
      <label>
        <input type="checkbox" checked={boxed} onChange={(e) => setBoxed(e.target.checked)} />
        wrap in section
      </label>
      {boxed ? (
        <section><Counter /></section> // div -> section: Counter is unmounted, count resets to 0
      ) : (
        <div><Counter /></div>
      )}
    </>
  );
}


/* ============================================================
   RULE 2: SAME POSITION, SAME TYPE -> KEEP AND UPDATE

   - the DOM node and the component instance are KEPT
   - STATE IS PRESERVED
   - only changed attributes / props are updated

   🔥 Classic trap: state belongs to the POSITION in the tree, not to the data.
   ============================================================ */

function TabContent({ title }) {
  const [likes, setLikes] = useState(0);
  return (
    <div>
      <h3>{title}</h3>
      <button onClick={() => setLikes(likes + 1)}>❤ {likes}</button>
    </div>
  );
}

export function SamePositionDemo() {
  const [tab, setTab] = useState("react");
  return (
    <>
      <button onClick={() => setTab("react")}>React</button>
      <button onClick={() => setTab("vue")}>Vue</button>
      <TabContent title={tab} />
      {/* like React 3 times, switch to Vue -> Vue also shows 3 likes!
          Same type (TabContent), same position -> same instance, only the title prop changed. */}
    </>
  );
}


/* ============================================================
   KEYS — 2 USES

   USE 1: LISTS
   Without keys React matches children by INDEX. Insert an item at the top
   and every item "moves down one index" -> React thinks all items changed.
   With stable keys React knows "item 7 is still item 7, it just moved",
   so it keeps its DOM node and state and only inserts the new one.

   USE 2: RESET STATE ON PURPOSE
   A key can be used on ANY element, not only in lists.
   When the key CHANGES, React treats it as a different element:
   unmount the old one, mount a new one -> fresh state.

       <TabContent key={tab} title={tab} />

   This is the clean fix for the SamePositionDemo bug above.
   ============================================================ */

export function KeyResetDemo() {
  const [tab, setTab] = useState("react");
  return (
    <>
      <button onClick={() => setTab("react")}>React</button>
      <button onClick={() => setTab("vue")}>Vue</button>
      <TabContent key={tab} title={tab} /> {/* new key -> new instance -> likes reset */}
    </>
  );
}


/* ============================================================
   INDEX AS KEY — WHY IT BREAKS

   Each row has an uncontrolled <input> (its value lives in the DOM).
   Add a new item at the TOP with index keys:
   - the new item gets key 0, the old first item now gets key 1 ...
   - React matches by key -> it reuses the old row 0 (with its typed text)
     for the NEW item -> the text appears in the wrong row.
   With key={item.id} everything stays attached to the right item.
   ============================================================ */

export function IndexKeyBug() {
  const [items, setItems] = useState([
    { id: 1, name: "Pizza" },
    { id: 2, name: "Pasta" },
  ]);

  function addTop() {
    setItems([{ id: Date.now(), name: "New " + items.length }, ...items]);
  }

  return (
    <>
      <button onClick={addTop}>Add on top</button>
      <h4>key = index ❌ (type in a box, then add)</h4>
      {items.map((item, i) => (
        <div key={i}>
          {item.name} <input />
        </div>
      ))}
      <h4>key = id ✅</h4>
      {items.map((item) => (
        <div key={item.id}>
          {item.name} <input />
        </div>
      ))}
    </>
  );
}


/* ============================================================
   COMPONENT DEFINED INSIDE A COMPONENT

   function Parent() {
     function Input() { ... }   // ❌ new function on every render
     return <Input />;
   }

   Every render creates a NEW Input function -> to React it's a DIFFERENT TYPE
   (Rule 1) -> unmount + mount every render -> loses state and focus.
   Always define components at the top level of the file.
   ============================================================ */

export function NestedComponentBug() {
  const [text, setText] = useState("");

  function BadInput() {
    return <input value={text} onChange={(e) => setText(e.target.value)} />;
  }

  return <BadInput />; // loses focus after every keystroke
}


/* ============================================================
   GOTCHAS
   - Changing a wrapper tag (div -> section) or the component type resets all
     state below it.
   - State is kept for the same type at the same position, even if you think
     it's "a different item" -> use a key to reset it.
   - Conditionally rendering in DIFFERENT positions keeps separate state:
       {isA ? <Counter /> : null}{!isA ? <Counter /> : null}  -> two positions
       {isA ? <Counter /> : <Counter />}                      -> same position, state shared
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is reconciliation?
   A: The process of comparing the new element tree with the previous one to
      find the minimum set of DOM changes. React uses a heuristic O(n)
      diffing algorithm.

   Q: What are the diffing rules?
   A: Same position + different type -> destroy the old subtree (state lost)
      and build a new one. Same position + same type -> keep the instance and
      DOM node, update changed props (state kept). Keys identify elements
      among siblings.

   Q: How do you reset a component's state from the parent?
   A: Give it a key that changes when it should reset: <Form key={userId} />.

   Q: Why shouldn't you define a component inside another component?
   A: It's a new function each render, so React sees a new type every time,
      unmounts and remounts it, and loses its state and focus.

   Q: Why do keys improve performance in lists?
   A: React can match old and new items by identity, so moving or inserting
      an item only moves/inserts that DOM node instead of updating every row.
   ============================================================ */
