// Try it: paste a component into 0_playground/src/App.jsx
// 1_Fundamentals 2 — Components, props, children, composition
// Docs: https://react.dev/learn/passing-props-to-a-component | https://react.dev/learn/keeping-components-pure

/* ============================================================
   COMPONENTS

   A component is a JavaScript function that returns React elements (JSX).
   - name starts with a CAPITAL letter -> <Card /> is a component,
     <card /> is treated as an HTML tag.
   - must be a PURE function with respect to props and state:
       same input (props, state, context) -> same JSX output
       no side effects DURING render (no fetch, no DOM changes,
       no changing variables outside the component).
     Side effects go in event handlers or useEffect.
   - React may call your component many times (re-renders, StrictMode,
     concurrent rendering) — that is only safe because it is pure.

   Class components still exist (componentDidMount, this.state...) but new
   code uses function components + hooks.
   ============================================================ */

let renderCount = 0;

export function ImpureCounter() {
  renderCount++; // ❌ side effect during render: changes a variable outside
  return <p>Rendered {renderCount} times</p>; // with StrictMode you see 2, not 1
}


/* ============================================================
   PROPS

   Props = how a parent passes data DOWN to a child (one-way data flow).
   - props is ONE object -> usually destructured: function Card({ title, price })
   - props are READ-ONLY. A child must never change its props.
     Changing them would change the parent's data -> breaks the one-way flow
     and makes the component impure.
   - anything can be a prop: strings, numbers, arrays, objects, functions, JSX.
   - passing a function as a prop = how a child talks UP to the parent
     (e.g. onAdd, onDelete).
   - non-string values need {}:  <Card price={10} inStock={true} />
   - default values with destructuring defaults: { size = "md" }

   PROPS vs STATE
   - props: data from the parent, read-only, the parent owns it
   - state: data owned by the component itself, can change over time
            via the setter, and changing it triggers a re-render
   ============================================================ */

function Pizza({ name, price, soldOut = false, onOrder }) {
  // price = price * 2; // ❌ never mutate props
  return (
    <li style={{ opacity: soldOut ? 0.4 : 1 }}>
      {name} — ${price}
      <button disabled={soldOut} onClick={() => onOrder(name)}>
        Order
      </button>
    </li>
  );
}

export function Menu() {
  function handleOrder(name) {
    console.log("Ordered:", name); // child -> parent communication through a function prop
  }

  return (
    <ul>
      <Pizza name="Margherita" price={10} onOrder={handleOrder} />
      <Pizza name="Pepperoni" price={12} soldOut onOrder={handleOrder} />
      {/* `soldOut` alone = soldOut={true} */}
    </ul>
  );
}


/* ============================================================
   CHILDREN PROP & COMPOSITION

   Whatever you put BETWEEN the opening and closing tags arrives as
   props.children:

       <Box>
         <h2>Title</h2>     <- this is Box's `children`
       </Box>

   Composition = building components by combining them through children
   (or any prop that receives JSX), instead of hard-coding what goes inside.

   Why it matters:
   1. reusable "slot" components: Modal, Card, Layout, Box
   2. it fixes PROP DRILLING without context: the parent that owns the data
      renders the deep child directly and passes it as children, so the
      middle components don't need to forward props.
   3. performance: children created by the parent are not re-created when
      the wrapper re-renders because of its OWN state
      (more in 7_Performance).
   ============================================================ */

function Box({ title, children }) {
  return (
    <section style={{ border: "1px solid #ccc", padding: 12, margin: 8 }}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

export function CompositionDemo() {
  const user = { name: "Abdo" };

  return (
    <>
      <Box title="Profile">
        <p>Hello {user.name}</p> {/* no need to pass `user` through Box */}
      </Box>
      <Box title="Settings">
        <button>Dark mode</button>
      </Box>
    </>
  );
}

// You can also pass JSX in named props ("slots"):
//   <Layout sidebar={<Nav />} content={<Posts />} />


/* ============================================================
   COMPONENT SIZE & SPLITTING (Jonas' guidelines)

   Split a component when:
   - it does more than one thing (logical separation)
   - a part is reused somewhere else
   - it gets so big that you need to scroll a lot to understand it
   But don't over-split into dozens of 5-line components either.

   Component categories:
   - stateless / presentational: only receive props and show UI
   - stateful: have state
   - structural: pages, layouts, screens
   ============================================================ */


/* ============================================================
   GOTCHAS
   - Declaring a component INSIDE another component:
        function Parent() { function Child() {...} return <Child /> }
     Child becomes a NEW function on every render -> React sees a different
     type each time -> unmounts and remounts it -> its state is lost.
     Always declare components at the top level. (details in 3_How_React_Works/2)
   - Lowercase component names -> React treats them as unknown HTML tags.
   - Spreading everything: <Child {...props} /> is fine but hides what
     the child actually needs.
   - Passing a new object/array/function every render to a memoized child
     breaks memo (7_Performance).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What are props? Can a child change them?
   A: Data passed from parent to child. They are read-only; a child must not
      mutate them. To change parent data, the child calls a function the
      parent passed as a prop.

   Q: Props vs state?
   A: Props come from outside and are owned by the parent. State is internal,
      owned by the component, and updating it re-renders the component.

   Q: What does "one-way data flow" mean?
   A: Data flows from parent to child through props, never the other way.
      Children send events up through callbacks. This makes the app
      predictable and easier to debug.

   Q: Why must components be pure?
   A: React can call them any number of times and in any order (re-renders,
      StrictMode, concurrent rendering). Pure functions give the same output
      for the same input, so this is safe.

   Q: What is props.children? What is composition?
   A: children is the content between a component's tags. Composition means
      building UIs by passing components/JSX into other components, making
      reusable wrappers and avoiding prop drilling.

   Q: How do you avoid prop drilling?
   A: First try composition (pass the deep component as children). If many
      distant components need the data, use Context or a state library.
   ============================================================ */
