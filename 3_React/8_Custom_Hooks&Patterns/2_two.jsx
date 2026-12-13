// Try it: paste a component into 0_playground/src/App.jsx
// 8_Custom_Hooks&Patterns 2 — Compound components, render props, HOC, controlled props
// Docs: https://react.dev/learn/passing-data-deeply-with-context | https://react.dev/reference/react/cloneElement#alternatives

import { createContext, useContext, useState, cloneElement } from "react";

/* ============================================================
   WHY PATTERNS

   Reusable components hit the same wall: how to make them FLEXIBLE without
   adding 20 props (showIcon, iconPosition, titleColor, footerText...)?
   Patterns give the CALLER control over structure, rendering or state.

   Today's priority order:
   1. custom hooks         -> reuse logic            (1_one.jsx)
   2. compound components  -> flexible structure     (very common in UI libs)
   3. render props         -> caller controls what's rendered
   4. HOCs                 -> mostly legacy, still in some libraries
   ============================================================ */


/* ============================================================
   1. COMPOUND COMPONENTS

   A set of components that work TOGETHER and share implicit state through
   context — like <select> and <option> in HTML.

       <Modal>
         <Modal.Open opens="login"><button>Login</button></Modal.Open>
         <Modal.Window name="login"><LoginForm /></Modal.Window>
       </Modal>

   - parent holds the state and provides it via context
   - children read it; the caller arranges them however it wants
   - no prop explosion: want a footer? add <Accordion.Footer>, don't add
     a showFooter prop
   Used by: Radix UI, shadcn/ui, Headless UI, Reach UI.
   ============================================================ */

const AccordionContext = createContext(null);

function Accordion({ children, allowMultiple = false }) {
  const [openIds, setOpenIds] = useState([]);

  function toggle(id) {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : allowMultiple ? [...prev, id] : [id]
    );
  }

  return (
    <AccordionContext value={{ openIds, toggle }}>
      <div style={{ border: "1px solid #ccc" }}>{children}</div>
    </AccordionContext>
  );
}

const ItemContext = createContext(null);

function Item({ id, children }) {
  return <ItemContext value={id}><div style={{ borderBottom: "1px solid #eee" }}>{children}</div></ItemContext>;
}

function Trigger({ children }) {
  const { openIds, toggle } = useContext(AccordionContext);
  const id = useContext(ItemContext);
  return (
    <button style={{ width: "100%", textAlign: "left" }} onClick={() => toggle(id)}>
      {openIds.includes(id) ? "▾" : "▸"} {children}
    </button>
  );
}

function Content({ children }) {
  const { openIds } = useContext(AccordionContext);
  const id = useContext(ItemContext);
  return openIds.includes(id) ? <div style={{ padding: 8 }}>{children}</div> : null;
}

// attach the parts to the parent -> nice API: Accordion.Item
Accordion.Item = Item;
Accordion.Trigger = Trigger;
Accordion.Content = Content;

export function AccordionDemo() {
  return (
    <Accordion allowMultiple>
      <Accordion.Item id="a">
        <Accordion.Trigger>What is React?</Accordion.Trigger>
        <Accordion.Content>A library for building UIs.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item id="b">
        <Accordion.Content>(content can come BEFORE the trigger — caller decides)</Accordion.Content>
        <Accordion.Trigger>Why compound components?</Accordion.Trigger>
      </Accordion.Item>
    </Accordion>
  );
}

/* cloneElement trick (seen in Jonas' Modal.Open):
       function Open({ children, opens }) {
         const { open } = useContext(ModalContext);
         return cloneElement(children, { onClick: () => open(opens) });
       }
   It injects props into whatever element the caller passed. Works, but
   react.dev lists cloneElement as legacy/fragile; libraries now prefer an
   `asChild` prop or render props. */
export function CloneElementExample({ children }) {
  return cloneElement(children, { onClick: () => console.log("injected onClick") });
}


/* ============================================================
   2. RENDER PROPS

   The component owns the LOGIC; the caller passes a FUNCTION that decides
   what to RENDER with it.

       <List items={people} render={(person) => <PersonCard {...person} />} />

   Variant: children as a function:
       <MouseTracker>{({ x, y }) => <p>{x}, {y}</p>}</MouseTracker>

   Before hooks, this was THE way to share logic. Today, a custom hook is
   usually simpler for logic. Render props are still great when a component
   must let the caller control rendering of each item/slot:
   lists, tables (TanStack Table cell renderers), virtualized lists, forms
   (react-hook-form's <Controller render={...}>).
   ============================================================ */

function List({ title, items, render, emptyText = "Nothing here" }) {
  const [isOpen, setIsOpen] = useState(true);
  const [collapsed, setCollapsed] = useState(true);
  const displayed = collapsed ? items.slice(0, 2) : items;

  return (
    <div>
      <h4 onClick={() => setIsOpen((o) => !o)} style={{ cursor: "pointer" }}>{title} {isOpen ? "−" : "+"}</h4>
      {isOpen && (items.length ? <ul>{displayed.map(render)}</ul> : <p>{emptyText}</p>)}
      {items.length > 2 && (
        <button onClick={() => setCollapsed((c) => !c)}>{collapsed ? `Show all ${items.length}` : "Show less"}</button>
      )}
    </div>
  );
}

export function RenderPropsDemo() {
  const products = [{ id: 1, name: "Laptop", price: 900 }, { id: 2, name: "Phone", price: 500 }, { id: 3, name: "Mouse", price: 20 }];
  const companies = [{ id: 1, name: "AZL", city: "Cairo" }, { id: 2, name: "Acme", city: "Giza" }, { id: 3, name: "Nile", city: "Alex" }];

  return (
    <>
      <List title="Products" items={products} render={(p) => <li key={p.id}>{p.name} — ${p.price}</li>} />
      <List title="Companies" items={companies} render={(c) => <li key={c.id}>🏢 {c.name} ({c.city})</li>} />
      {/* same open/collapse logic, completely different rendering */}
    </>
  );
}


/* ============================================================
   3. HIGHER-ORDER COMPONENTS (HOC)

   A FUNCTION that takes a component and returns a NEW component with extra
   props/behavior:
       const EnhancedList = withToggles(ProductList);

   Examples you'll meet: connect() from old Redux, withRouter (React Router
   v5), withAuth, memo() itself is a HOC.

   Downsides: wrapper hell in DevTools, unclear where props come from,
   prop name collisions, static typing is painful.
   Today: prefer custom hooks. Know HOCs to read older code.
   ============================================================ */

function withLogger(WrappedComponent) {
  function WithLogger(props) {
    console.log(`render ${WrappedComponent.name} with`, props);
    return <WrappedComponent {...props} />;
  }
  WithLogger.displayName = `withLogger(${WrappedComponent.name})`; // nicer name in DevTools
  return WithLogger;
}

function Greeting({ name }) {
  return <p>Hello {name}</p>;
}

const GreetingWithLogger = withLogger(Greeting); // create HOCs OUTSIDE components (or it remounts)

export function HocDemo() {
  return <GreetingWithLogger name="Abdo" />;
}


/* ============================================================
   4. CONTROLLED vs UNCONTROLLED COMPONENT PROPS

   Like <input value onChange> vs <input defaultValue>: a reusable component
   can let the parent EITHER control its state OR leave it internal.

       <Tabs />                                   // uncontrolled: manages its own active tab
       <Tabs value={tab} onChange={setTab} />     // controlled: parent owns the state

   Rule: if `value` prop is defined -> use it; otherwise use internal state.
   This is how Radix/shadcn components work (open / defaultOpen / onOpenChange).
   ============================================================ */

function Tabs({ tabs, value, defaultValue = tabs[0], onChange }) {
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = value !== undefined;
  const active = isControlled ? value : internal;

  function select(tab) {
    if (!isControlled) setInternal(tab);
    onChange?.(tab);
  }

  return (
    <div>
      {tabs.map((t) => (
        <button key={t} onClick={() => select(t)} style={{ fontWeight: t === active ? "bold" : "normal" }}>
          {t}
        </button>
      ))}
    </div>
  );
}

export function TabsDemo() {
  const [tab, setTab] = useState("Orders");
  return (
    <>
      <Tabs tabs={["Home", "Profile"]} /> {/* uncontrolled */}
      <Tabs tabs={["Orders", "Products"]} value={tab} onChange={setTab} /> {/* controlled */}
      <p>Parent knows: {tab}</p>
    </>
  );
}


/* ============================================================
   GOTCHAS
   - Compound component parts used outside their parent -> context is null.
     Add a guard hook that throws (6_Reducer&Context/2).
   - Render prop functions are new each render -> a memo child receiving
     them re-renders (usually fine).
   - HOCs created inside a component remount the wrapped component every render.
   - A component switching from uncontrolled to controlled (value goes from
     undefined to a value) -> pick one mode and keep it.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is the compound component pattern?
   A: A group of components that share implicit state through context and are
      composed by the caller (Accordion, Accordion.Item, Accordion.Trigger),
      giving flexible structure without many props.

   Q: What is a render prop?
   A: A prop that is a function returning JSX; the component calls it with
      its data so the caller decides what to render.

   Q: What is a HOC? Why are they less used now?
   A: A function that takes a component and returns an enhanced one. Custom
      hooks replaced most uses because HOCs cause wrapper nesting, hidden
      props and name collisions.

   Q: Custom hook vs render props vs HOC to share logic?
   A: Custom hook for logic. Render props when the caller must control
      rendering. HOCs mainly in legacy code or library APIs.

   Q: How do you make a component work controlled and uncontrolled?
   A: Use the value prop when it's defined, otherwise internal state seeded
      from defaultValue, and always call onChange.
   ============================================================ */
