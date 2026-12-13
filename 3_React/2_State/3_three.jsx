// Try it: paste a component into 0_playground/src/App.jsx
// 2_State 3 — Controlled vs uncontrolled inputs, updating objects & nested state
// Docs: https://react.dev/learn/updating-objects-in-state | https://react.dev/learn/updating-arrays-in-state | https://react.dev/reference/react-dom/components/input

import { useState, useRef } from "react";

/* ============================================================
   CONTROLLED INPUTS

   React state is the single source of truth for the input's value:
   1. value={state}
   2. onChange={e => setState(e.target.value)}
   Every keystroke -> setState -> re-render -> input shows the state.

   Pros: you always know the value -> instant validation, formatting,
         disabling the submit button, resetting the form with setState("").
   Cons: re-render on every keystroke (usually fine).

   value without onChange -> React warns and the input becomes read-only.
   ============================================================ */

export function ControlledForm() {
  const [form, setForm] = useState({ name: "", email: "", plan: "free", agree: false });

  // one handler for all fields, using the input's name attribute
  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  const isValid = form.name.length > 1 && form.email.includes("@") && form.agree; // derived

  return (
    <form onSubmit={(e) => { e.preventDefault(); console.log(form); }}>
      <input name="name" value={form.name} onChange={handleChange} placeholder="Name" />
      <input name="email" value={form.email} onChange={handleChange} placeholder="Email" />
      <select name="plan" value={form.plan} onChange={handleChange}>
        <option value="free">Free</option>
        <option value="pro">Pro</option>
      </select>
      <label>
        <input type="checkbox" name="agree" checked={form.agree} onChange={handleChange} /> agree
      </label>
      <button disabled={!isValid}>Send</button>
    </form>
  );
}


/* ============================================================
   UNCONTROLLED INPUTS

   The DOM keeps the value. You read it when you need it:
   - with a ref:           inputRef.current.value
   - with FormData:        new FormData(e.target).get("name")
   - defaultValue / defaultChecked set the initial value only.

   Pros: no re-render per keystroke, less code, good for big forms.
   This is how react-hook-form works (refs + subscriptions) -> fast forms.
   React 19 form actions (<form action={fn}>) also lean on uncontrolled
   inputs + FormData (12_Forms, 18_React19&Modern).
   ============================================================ */

export function UncontrolledForm() {
  const nameRef = useRef(null);

  function handleSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    console.log("ref:", nameRef.current.value, "| FormData:", Object.fromEntries(data));
  }

  return (
    <form onSubmit={handleSubmit}>
      <input ref={nameRef} name="name" defaultValue="Abdo" />
      <input name="city" placeholder="City" />
      <button>Send</button>
    </form>
  );
}


/* ============================================================
   UPDATING OBJECTS & NESTED STATE

   Never mutate -> always create a NEW object/array for every level that
   changes (copy the path down to the change). Untouched branches can be
   reused as they are.

       const [user, setUser] = useState({
         name: "Abdo",
         address: { city: "Cairo", street: "Tahrir" },
         skills: ["React"],
       });

       // change a nested field: copy each level on the path
       setUser(prev => ({ ...prev, address: { ...prev.address, city: "Giza" } }));

       // add to a nested array
       setUser(prev => ({ ...prev, skills: [...prev.skills, "TS"] }));

   Spread is SHALLOW: { ...user } copies the top level only;
   user.address is still the SAME object -> mutating copy.address.city
   also mutates the original.

   Deep nesting is painful -> flatten the state, or use Immer
   (useImmer / Redux Toolkit uses Immer internally: you "mutate" a draft
   and Immer produces the new immutable object).

   Array cheat sheet (no mutation):
       add      [...arr, x]          / [x, ...arr]
       remove   arr.filter(...)
       update   arr.map(...)
       insert   [...arr.slice(0, i), x, ...arr.slice(i)]
       sort     [...arr].sort() or arr.toSorted()   (sort() mutates!)
       reverse  arr.toReversed()
   ============================================================ */

export function NestedUpdateDemo() {
  const [user, setUser] = useState({ name: "Abdo", address: { city: "Cairo" } });

  function badMove() {
    const copy = { ...user };
    copy.address.city = "Alex"; // ❌ address is shared with the old state
    setUser(copy); // re-renders (copy is new), but the OLD state was mutated too
  }

  function goodMove() {
    setUser((prev) => ({ ...prev, address: { ...prev.address, city: "Giza" } }));
  }

  return (
    <>
      <p>{user.name} lives in {user.address.city}</p>
      <button onClick={badMove}>bad move</button>
      <button onClick={goodMove}>good move</button>
    </>
  );
}


/* ============================================================
   GOTCHAS
   - Switching between value={undefined} and value="..." -> "changing an
     uncontrolled input to be controlled" warning. Initialize with "" not undefined.
   - Number inputs give strings: Number(e.target.value).
   - arr.sort() / arr.reverse() / arr.splice() mutate the state array.
   - Shallow copy + nested mutation = the old state changes too.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Controlled vs uncontrolled components?
   A: Controlled: React state holds the value (value + onChange), re-renders on
      every change, easy validation. Uncontrolled: the DOM holds the value,
      read via ref or FormData, fewer re-renders.

   Q: Which does react-hook-form use and why?
   A: Mostly uncontrolled inputs registered with refs, so typing doesn't
      re-render the whole form -> better performance.

   Q: How do you update a nested object in state?
   A: Create new objects along the path to the change with spread:
      { ...prev, address: { ...prev.address, city } }. Or use Immer.

   Q: Why is { ...obj } not enough for nested state?
   A: Spread is shallow; nested objects are still shared references with
      the old state.

   Q: Why does "uncontrolled to controlled" warning happen?
   A: The value started as undefined (uncontrolled) and later became a
      string (controlled). Initialize with an empty string.
   ============================================================ */
