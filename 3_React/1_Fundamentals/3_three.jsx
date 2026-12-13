// Try it: paste a component into 0_playground/src/App.jsx
// 1_Fundamentals 3 — Conditional rendering, rendering lists, keys (basics), events
// Docs: https://react.dev/learn/conditional-rendering | https://react.dev/learn/rendering-lists | https://react.dev/learn/responding-to-events

/* ============================================================
   CONDITIONAL RENDERING — 3 ways

   1. &&          -> show something or nothing
        {isOpen && <Modal />}
   2. ternary     -> choose between two things
        {isLoading ? <Spinner /> : <List />}
   3. early return -> the whole component changes
        if (error) return <Error />;
        return <Page />;

   Remember: false / null / undefined render nothing,
   but 0 and "" can show up (0 shows on screen).
   ============================================================ */

export function Status({ isLoading, error, items }) {
  if (error) return <p>❌ {error}</p>; // early return

  return (
    <div>
      {isLoading ? <p>Loading...</p> : <p>{items.length} items</p>}
      {items.length > 0 && <p>First: {items[0]}</p>}
      {/* ❌ {items.length && ...} would print 0 when empty */}
    </div>
  );
}


/* ============================================================
   RENDERING LISTS

   JSX has no for loop -> use array.map() and return JSX for each item.
   Filter / sort BEFORE mapping (derive the data, don't store it twice).

   Every item in a list needs a `key` prop that is:
   - UNIQUE among its siblings (not globally)
   - STABLE: the same item keeps the same key across renders
   Best key = an id from the data (database id, uuid created when the item
   was created). Never Math.random() or crypto.randomUUID() during render.

   The key goes on the OUTERMOST element returned by map:
       items.map(item => <Item key={item.id} {...item} />)   ✅
       items.map(item => <li><Item key={item.id} /></li>)    ❌ key on the wrong element

   `key` is NOT a normal prop: the child can't read props.key.
   WHY keys matter (what React does with them) -> 3_How_React_Works/2_two.jsx
   ============================================================ */

const pizzas = [
  { id: 1, name: "Margherita", price: 10, soldOut: false },
  { id: 2, name: "Pepperoni", price: 12, soldOut: true },
  { id: 3, name: "Funghi", price: 11, soldOut: false },
];

export function PizzaList() {
  const available = pizzas.filter((p) => !p.soldOut); // derive, don't store

  return (
    <ul>
      {available.map((pizza) => (
        <li key={pizza.id}>
          {pizza.name} — ${pizza.price}
        </li>
      ))}
    </ul>
  );
}


/* ============================================================
   EVENTS

   - camelCase: onClick, onChange, onSubmit
   - pass a FUNCTION, don't call it:
        onClick={handleClick}            ✅
        onClick={handleClick()}          ❌ runs during render
        onClick={() => handleDelete(id)} ✅ when you need arguments
   - the handler gets a SyntheticEvent: React's cross-browser wrapper around
     the native event (same API: e.target, e.preventDefault(), e.stopPropagation()).
     The native one is in e.nativeEvent.
   - React doesn't attach a listener to every element. Since React 17 it
     listens ONCE on the root container (#root) and dispatches events itself
     (event delegation). Before 17 it was on `document`.
   - forms: call e.preventDefault() in onSubmit to stop the page reload.
   - convention: handler functions `handleX`, handler props `onX`.
   ============================================================ */

export function Form() {
  function handleSubmit(e) {
    e.preventDefault(); // otherwise the browser reloads the page
    console.log("submitted");
  }

  return (
    <form onSubmit={handleSubmit}>
      <input placeholder="Pizza name" onChange={(e) => console.log(e.target.value)} />
      <button>Add</button>
    </form>
  );
}


/* ============================================================
   GOTCHAS
   - onClick={handleDelete(id)} calls the function on every render.
   - key={index}: fine ONLY for static lists that never reorder, insert or
     delete. Otherwise state/inputs stick to the wrong item.
   - Generating keys during render (Math.random) -> every item remounts
     every render -> slow + state lost.
   - Duplicate keys -> React warns and items may be skipped or duplicated.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Ways to render conditionally?
   A: && for show/hide, ternary for either/or, early return for different
      whole outputs. Watch out for 0 with &&.

   Q: Why do list items need keys? What makes a good key?
   A: Keys let React identify which item is which between renders, so it can
      keep, move or remove the right DOM nodes and state. A good key is
      unique among siblings and stable — usually the item's id.

   Q: Why is index as key a bad idea?
   A: If items are inserted, deleted or reordered, the index of each item
      changes, so React matches the wrong old item to the new one -> wrong
      state, wrong input values, extra re-renders.

   Q: What is a synthetic event?
   A: React's wrapper around the browser's native event, giving the same API
      in every browser. React handles events through delegation on the root.

   Q: onClick={fn} vs onClick={fn()}?
   A: The first passes the function to be called on click. The second calls
      it immediately during render and passes its return value.
   ============================================================ */
