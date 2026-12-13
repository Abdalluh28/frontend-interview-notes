// Try it: paste a component into 0_playground/src/App.jsx
// 1_Fundamentals 1 — What React is, JSX, and React elements
// Docs: https://react.dev/learn/writing-markup-with-jsx | https://react.dev/learn/javascript-in-jsx-with-curly-braces

/* ============================================================
   WHY REACT EXISTS

   Vanilla JS problem:
   - the UI must stay in sync with the data, and doing that by hand means
     a lot of direct DOM manipulation (querySelector, textContent, appendChild...)
   - data often lives inside the DOM itself -> hard to reason about, easy to get bugs
   - result: spaghetti code as the app grows

   React's answer:
   - DECLARATIVE: you describe WHAT the UI should look like for a given state,
     React figures out HOW to update the DOM.
   - COMPONENT-BASED: UI is split into small reusable pieces.
   - STATE-DRIVEN: UI = f(state). Change the state -> React re-renders -> UI updates.
     That is why it is called "React": it reacts to state changes.

   React is a LIBRARY (only the view layer), not a full framework.
   Routing, data fetching, forms, styling are chosen by you
   (or by a framework built on React, like Next.js).
   ============================================================ */


/* ============================================================
   JSX

   JSX is a syntax extension: HTML-like code inside JavaScript.
   Browsers don't understand it -> a compiler (Babel / SWC / esbuild in Vite)
   turns it into normal function calls.

       const el = <h1 className="title">Hello {name}</h1>;

   compiles to (new JSX transform, React 17+):

       import { jsx as _jsx } from "react/jsx-runtime";
       const el = _jsx("h1", { className: "title", children: ["Hello ", name] });

   old transform (before React 17) — that's why old files had `import React`:

       const el = React.createElement("h1", { className: "title" }, "Hello ", name);

   JSX rules:
   - one root element per return  -> wrap in <div> or a Fragment <>...</>
   - every tag must be closed      -> <img />, <br />
   - className instead of class, htmlFor instead of for (they are JS reserved words)
   - camelCase attributes          -> onClick, tabIndex, strokeWidth
   - style takes an OBJECT         -> style={{ color: "red", fontSize: 16 }}
   - {} = "enter JavaScript mode"  -> only EXPRESSIONS inside, no if / for / const
   - comments inside JSX           -> {/* comment *\/}
   ============================================================ */

export function JsxDemo() {
  const name = "Abdo";
  const skills = ["React", "TypeScript"];
  const isLoggedIn = true;

  return (
    <>
      <h1 className="title" style={{ color: "teal" }}>
        Hello {name.toUpperCase()}
      </h1>
      <p>You know {skills.length} skills</p>
      <p>{isLoggedIn ? "Welcome back" : "Please log in"}</p>
      {/* if / for are statements -> not allowed here, use ternary / && / map */}
    </>
  );
}


/* ============================================================
   REACT ELEMENT vs COMPONENT vs COMPONENT INSTANCE

   - COMPONENT: the function you write  -> function Button() { ... }
   - COMPONENT INSTANCE: created when you USE it -> <Button /> <Button />
     = two instances, each with its own state, props and lifecycle.
   - REACT ELEMENT: what the component RETURNS after JSX is compiled.
     A plain, immutable JS object describing what should be on screen:

       { type: "h1", props: { className: "title", children: "Hello" }, key: null, ... }

   A React element is NOT a DOM element. It is a cheap description.
   React later turns these descriptions into real DOM nodes (in the commit phase).

   Never call a component like a function: Button()
   - it would not create an instance -> its hooks belong to the PARENT
   - always render it: <Button />
   ============================================================ */

export function ElementDemo() {
  const element = <h1 className="title">Hello</h1>;
  console.log(element); // { $$typeof: Symbol(react.transitional.element), type: "h1", props: {...}, key: null }

  // element.props.className = "x"; // ❌ elements are frozen in dev — they are immutable

  return element;
}


/* ============================================================
   FRAGMENTS

   <></> lets you return several elements without adding an extra <div> to the DOM.
   Use <Fragment key={id}> (import { Fragment } from "react") when you need a key,
   e.g. in a list. The short syntax <></> can't take a key.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - {0 && <List />} renders "0" on screen. 0 is falsy but React renders numbers.
     -> use {items.length > 0 && <List />} or a ternary.
   - true, false, null, undefined render NOTHING. Useful for conditional rendering.
   - Objects can't be rendered as children -> {user} throws, {user.name} works.
   - Calling a component as Button() instead of <Button /> breaks hooks rules.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is React? Why use it over vanilla JS?
   A: A declarative, component-based library for building UIs where the UI is a
      function of state. It keeps the UI in sync with data automatically, so we
      avoid manual DOM manipulation and spaghetti code.

   Q: What is JSX? Do browsers understand it?
   A: A syntax extension that looks like HTML. Browsers don't understand it; a
      compiler turns it into jsx() / React.createElement() calls that return
      React elements (plain objects).

   Q: Why don't we need `import React` in every file anymore?
   A: Since React 17 the new JSX transform imports jsx() from "react/jsx-runtime"
      automatically.

   Q: Difference between a component, an instance and an element?
   A: Component = the function (blueprint). Instance = each usage <C />, with its
      own state. Element = the object the component returns describing the UI.

   Q: Why does {0 && <X />} show 0?
   A: && returns the first falsy value, which is 0, and React renders numbers.

   Q: Why className and not class?
   A: JSX is JavaScript and `class` is a reserved word.
   ============================================================ */
