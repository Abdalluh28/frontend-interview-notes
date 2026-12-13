// Try it: paste a component into 0_playground/src/App.tsx (or any .tsx file there)
// 9_TypeScript 1 — Typing components: props, children, events, native props, union props
// Docs: https://react.dev/learn/typescript | https://react-typescript-cheatsheet.netlify.app
// TypeScript as a LANGUAGE (generics, utility types, narrowing, tsconfig...): see 19_TS/src/notes

import { useState } from "react";
import type { ReactNode, ComponentProps, CSSProperties, ChangeEvent, FormEvent, MouseEvent } from "react";

/* ============================================================
   SETUP NOTES
   - Vite only STRIPS types (esbuild), it doesn't check them. Type errors show
     in the editor and with `tsc --noEmit` (add it to the build script).
   - Types come from @types/react and @types/react-dom.
   - React 19 types: no global JSX namespace -> use React.JSX if needed;
     ref is a normal prop; useRef always needs an argument.
   ============================================================ */


/* ============================================================
   TYPING PROPS

   Use a `type` (or `interface`) for the props object and annotate the
   destructured parameter. Don't use React.FC: it's not needed and used to
   add implicit children.

   type vs interface for props:
   - both work. `type` can express unions/intersections; `interface` can be
     extended and merged. Pick one convention per project (many use `type`).
   ============================================================ */

type ButtonVariant = "primary" | "secondary" | "danger"; // union of literals = allowed values only

type BadgeProps = {
  label: string;
  count?: number;                       // optional
  variant?: ButtonVariant;              // optional with default below
  onClick?: (label: string) => void;    // function prop: parameters + return type
};

export function Badge({ label, count = 0, variant = "primary", onClick }: BadgeProps) {
  return (
    <span className={`badge badge-${variant}`} onClick={() => onClick?.(label)}>
      {label} ({count})
    </span>
  );
}
// <Badge label="New" variant="warning" />  ❌ Type '"warning"' is not assignable to type 'ButtonVariant'


/* ============================================================
   CHILDREN & JSX PROPS

   ReactNode = anything React can render: JSX, string, number, null,
   undefined, boolean, arrays of them. Use it for children and "slot" props.
   ReactElement (React.JSX.Element) = only JSX elements — narrower.
   ============================================================ */

type CardProps = {
  title: string;
  children: ReactNode;
  footer?: ReactNode;          // a slot
  style?: CSSProperties;       // typed inline style object
};

export function Card({ title, children, footer, style }: CardProps) {
  return (
    <section style={{ border: "1px solid #ccc", padding: 12, ...style }}>
      <h3>{title}</h3>
      {children}
      {footer && <footer>{footer}</footer>}
    </section>
  );
}


/* ============================================================
   EXTENDING NATIVE ELEMENT PROPS

   A wrapper around <button> should accept everything a button accepts
   (type, disabled, aria-*, onClick...). Don't retype them:

       ComponentProps<"button">        all props of a native <button> (incl. ref in React 19)
       ComponentProps<typeof Card>     props of one of your components
       Omit<..., "x"> / & { ... }      remove / add props
   ============================================================ */

type MyButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  isLoading?: boolean;
};

export function MyButton({ variant = "primary", isLoading = false, children, disabled, ...rest }: MyButtonProps) {
  return (
    <button {...rest} disabled={disabled || isLoading} data-variant={variant}>
      {isLoading ? "Loading..." : children}
    </button>
  );
}
// <MyButton type="submit" aria-label="save" onClick={(e) => e.currentTarget}>Save</MyButton>  ✅ all native props work


/* ============================================================
   EVENTS

   Inline handlers are inferred automatically:
       <input onChange={(e) => e.target.value} />   // e: ChangeEvent<HTMLInputElement>

   When the handler is a separate function, type the event:
       ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
       FormEvent<HTMLFormElement>
       MouseEvent<HTMLButtonElement>
       KeyboardEvent<HTMLInputElement>
   Trick: hover the inline version in VS Code to see the exact type.
   ============================================================ */

export function SignupForm() {
  const [email, setEmail] = useState(""); // inferred as string

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setEmail(e.target.value);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    console.log(Object.fromEntries(data));
  }

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    console.log("clicked at", e.clientX, e.clientY);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" value={email} onChange={handleChange} />
      <button onClick={handleClick}>Sign up</button>
    </form>
  );
}


/* ============================================================
   DISCRIMINATED UNION PROPS — "IF A THEN B IS REQUIRED"

   Make invalid prop combinations impossible:
   - a link needs href, a button needs onClick
   - status "error" must come with an error message
   A shared literal field (`as`, `status`, `type`) lets TS narrow the type.
   ============================================================ */

type ActionProps =
  | { as: "link"; href: string; children: ReactNode }
  | { as: "button"; onClick: () => void; children: ReactNode };

export function Action(props: ActionProps) {
  if (props.as === "link") {
    return <a href={props.href}>{props.children}</a>; // TS knows href exists here
  }
  return <button onClick={props.onClick}>{props.children}</button>; // and onClick here
}
// <Action as="link" onClick={() => {}}>x</Action>  ❌ 'href' is missing, 'onClick' does not exist

type StatusProps =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; data: string[] };

export function StatusView(props: StatusProps) {
  switch (props.status) {
    case "loading":
      return <p>Loading...</p>;
    case "error":
      return <p>⛔ {props.error}</p>;
    case "success":
      return <ul>{props.data.map((d) => <li key={d}>{d}</li>)}</ul>;
  }
}


/* ============================================================
   GOTCHAS
   - React.FC: avoid. It hides the return type and (in old versions) added
     children implicitly.
   - Typing children as JSX.Element rejects strings and null -> use ReactNode.
   - `any` in props spreads silently everywhere. Prefer unknown + narrowing.
   - Spreading ...rest onto a DOM element: make sure custom props are pulled
     out first, or React warns about unknown attributes.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: How do you type a component's props?
   A: Define a type/interface for the props object and annotate the
      destructured parameter: function Card({ title }: CardProps).

   Q: What type do you use for children?
   A: ReactNode — it covers JSX, strings, numbers, null, arrays.

   Q: How do you make a wrapper accept all native button props?
   A: ComponentProps<"button"> combined with your own props, and spread the
      rest onto the <button>.

   Q: How do you type an onChange handler defined outside JSX?
   A: (e: ChangeEvent<HTMLInputElement>) => void. Hover the inline version
      in the editor to get the exact type.

   Q: What are discriminated union props?
   A: A union of prop shapes sharing a literal field, so TS enforces which
      props are allowed together and narrows inside the component.
   ============================================================ */
