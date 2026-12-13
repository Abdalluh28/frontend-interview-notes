// Try it: paste a component into 0_playground/src/App.jsx
// 5_Refs 2 — DOM refs, ref as a prop (React 19) / forwardRef, callback refs, useImperativeHandle
// Docs: https://react.dev/learn/manipulating-the-dom-with-refs | https://react.dev/reference/react/useImperativeHandle

import { useRef, useEffect, useImperativeHandle, useState } from "react";

/* ============================================================
   DOM REFS

       const inputRef = useRef(null);
       <input ref={inputRef} />

   React sets inputRef.current = the DOM node in the COMMIT phase,
   and sets it back to null when the node is removed.
   So: ref.current is null during the first render -> use it in effects
   or event handlers, never during render.

   Use the DOM directly only for things React doesn't manage:
   focus, scroll, measuring size/position, media playback, selecting text,
   integrating non-React libraries (maps, charts).
   Never change DOM content React renders (innerHTML, removing children)
   -> React's tree and the DOM go out of sync.
   ============================================================ */

export function SearchBar() {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current.focus(); // focus on mount

    function handleKey(e) {
      if (e.key === "Enter" && document.activeElement !== inputRef.current) {
        inputRef.current.focus(); // Enter anywhere focuses the search
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  return <input ref={inputRef} placeholder="Search... (press Enter anywhere)" />;
}

export function ScrollToBottom() {
  const [messages, setMessages] = useState(["Hi", "Hello"]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" }); // after the DOM has the new message
  }, [messages]);

  return (
    <>
      <div style={{ height: 100, overflow: "auto", border: "1px solid #ccc" }}>
        {messages.map((m, i) => <p key={i}>{m}</p>)}
        <div ref={endRef} />
      </div>
      <button onClick={() => setMessages((p) => [...p, "msg " + p.length])}>Add</button>
    </>
  );
}


/* ============================================================
   PASSING A REF TO YOUR OWN COMPONENT

   <MyInput ref={inputRef} /> — how does the ref reach the inner <input>?

   React 19+: `ref` is a NORMAL PROP for function components:
       function MyInput({ ref, ...props }) { return <input ref={ref} {...props} />; }

   React 18 and before: `ref` was NOT passed as a prop; you had to wrap:
       const MyInput = forwardRef(function MyInput(props, ref) {
         return <input ref={ref} {...props} />;
       });
   forwardRef still works in 19 but is no longer needed (and will be deprecated).
   You'll still see it in a lot of code (older shadcn/ui, libraries).
   ============================================================ */

function MyInput({ ref, label, ...props }) {
  return (
    <label>
      {label} <input ref={ref} {...props} />
    </label>
  );
}

export function RefAsPropDemo() {
  const ref = useRef(null);
  return (
    <>
      <MyInput ref={ref} label="Name" />
      <button onClick={() => ref.current.focus()}>Focus the inner input</button>
    </>
  );
}


/* ============================================================
   useImperativeHandle — EXPOSE ONLY WHAT YOU WANT

   Instead of giving the parent the whole DOM node, give it a small object
   with specific methods. The parent can't do anything else with the node.

       useImperativeHandle(ref, () => ({ focus, clear }), []);

   Use rarely: prefer props (declarative). Good for things like
   modal.open(), video.play(), form.reset() in reusable components.
   ============================================================ */

function FancyInput({ ref }) {
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current.focus(),
    clear: () => {
      inputRef.current.value = "";
      inputRef.current.focus();
    },
  }), []);

  return <input ref={inputRef} placeholder="type then clear" />;
}

export function ImperativeDemo() {
  const fancyRef = useRef(null);
  return (
    <>
      <FancyInput ref={fancyRef} />
      <button onClick={() => fancyRef.current.clear()}>Clear</button>
      {/* fancyRef.current.style -> undefined: the parent only gets { focus, clear } */}
    </>
  );
}


/* ============================================================
   CALLBACK REFS

   ref can also be a FUNCTION. React calls it with the node when it's
   attached. Useful when:
   - you need refs for a DYNAMIC LIST of items (can't call useRef in a loop)
   - you want to run code the moment a node appears (measure it)

   React 19: a callback ref can return a CLEANUP function (called on detach).
   Before 19: React called it again with null on detach.
   ============================================================ */

export function ListRefs() {
  const itemsRef = useRef(new Map()); // id -> DOM node
  const cats = ["Tom", "Felix", "Garfield", "Luna", "Simba", "Nala", "Oscar"];

  function scrollTo(name) {
    itemsRef.current.get(name)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  return (
    <>
      {cats.map((c) => <button key={c} onClick={() => scrollTo(c)}>{c}</button>)}
      <ul style={{ height: 60, overflow: "auto" }}>
        {cats.map((c) => (
          <li
            key={c}
            ref={(node) => {
              itemsRef.current.set(c, node);
              return () => itemsRef.current.delete(c); // React 19 cleanup
            }}
          >
            {c}
          </li>
        ))}
      </ul>
    </>
  );
}


/* ============================================================
   GOTCHAS
   - ref.current is null during the first render and after unmount -> use ?.
   - A ref on a conditional element is null while it's not rendered.
   - In React 18 code, <MyComp ref={r} /> without forwardRef -> ref is
     undefined inside and React warns.
   - Inline callback refs are new functions every render -> React detaches
     and re-attaches them each render (harmless, but know it).
   - Don't use refs to change what React renders; change state instead.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: When is a DOM ref's current set?
   A: In the commit phase, after the DOM node is created. It's null during
      the first render and is reset to null when the node is removed.

   Q: How do you pass a ref to a child component?
   A: React 19: ref is a normal prop. React 18: wrap the child in forwardRef.

   Q: What is useImperativeHandle for?
   A: To customize what the parent gets through the ref — a limited object
      with methods instead of the raw DOM node.

   Q: How do you keep refs for items in a list?
   A: Use a callback ref that stores each node in a Map inside one useRef,
      keyed by the item's id.

   Q: When is it OK to manipulate the DOM directly?
   A: For things React doesn't control: focus, scroll, measuring, media,
      third-party widgets. Never to change content React renders.
   ============================================================ */
