// Try it: paste a component into 0_playground/src/App.tsx (or any .tsx file there)
// 9_TypeScript 2 — Typing hooks, context, reducers, refs, generic components, API data
// Docs: https://react.dev/learn/typescript#typing-hooks | https://www.typescriptlang.org/docs/handbook/2/generics.html

import { createContext, useContext, useEffect, useReducer, useRef, useState } from "react";
import type { ReactNode, Dispatch, SetStateAction } from "react";

/* ============================================================
   useState

   Inferred from the initial value when it's obvious:
       const [count, setCount] = useState(0);          // number

   Give a generic when the initial value doesn't tell the full type:
       const [user, setUser] = useState<User | null>(null);
       const [items, setItems] = useState<Product[]>([]);   // [] alone would be never[]
       const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

   The setter's type (to pass it as a prop):
       Dispatch<SetStateAction<User | null>>
   ============================================================ */

type User = { id: number; name: string; email: string };

type UserFormProps = { setUser: Dispatch<SetStateAction<User | null>> };

function UserForm({ setUser }: UserFormProps) {
  return <button onClick={() => setUser({ id: 1, name: "Abdo", email: "a@b.com" })}>Login</button>;
}

export function UserDemo() {
  const [user, setUser] = useState<User | null>(null);
  // user.name  ❌ 'user' is possibly 'null' -> narrow first
  return user ? <p>Hi {user.name}</p> : <UserForm setUser={setUser} />;
}


/* ============================================================
   useReducer — DISCRIMINATED UNION FOR ACTIONS

   Type the state and make Action a union. In each `case`, TS narrows
   action to that variant -> payload is correctly typed, and unknown action
   types are compile errors.
   ============================================================ */

type CartItem = { id: number; name: string; price: number; qty: number };
type CartState = { items: CartItem[]; coupon: string | null };

type CartAction =
  | { type: "added"; item: Omit<CartItem, "qty"> }
  | { type: "removed"; id: number }
  | { type: "couponApplied"; code: string }
  | { type: "cleared" };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "added": {
      const existing = state.items.find((i) => i.id === action.item.id);
      return {
        ...state,
        items: existing
          ? state.items.map((i) => (i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i))
          : [...state.items, { ...action.item, qty: 1 }],
      };
    }
    case "removed":
      return { ...state, items: state.items.filter((i) => i.id !== action.id) };
    case "couponApplied":
      return { ...state, coupon: action.code };
    case "cleared":
      return { items: [], coupon: null };
    default: {
      const _exhaustive: never = action; // compile error if a case is missing
      return _exhaustive;
    }
  }
}

export function Cart() {
  const [cart, dispatch] = useReducer(cartReducer, { items: [], coupon: null });
  const total = cart.items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <>
      <button onClick={() => dispatch({ type: "added", item: { id: 1, name: "Mango", price: 30 } })}>Add mango</button>
      {/* dispatch({ type: "added" })  ❌ Property 'item' is missing */}
      <p>{cart.items.length} items — {total} EGP</p>
    </>
  );
}


/* ============================================================
   useRef — 2 KINDS
   1. DOM ref: useRef<HTMLInputElement>(null) -> ref.current is
      HTMLInputElement | null (React sets it) -> use ?. or a guard
   2. Mutable value: useRef<number | null>(null) for a timer id,
      you assign ref.current yourself
   React 19: useRef requires an argument and current is always writable.
   ============================================================ */

export function FocusInput() {
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null); // works in browser & Node

  useEffect(() => {
    inputRef.current?.focus();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <input
      ref={inputRef}
      onChange={() => {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => console.log("stopped typing"), 500);
      }}
    />
  );
}


/* ============================================================
   CONTEXT — TYPED, WITH A SAFE HOOK

   createContext<Type | undefined>(undefined) + a hook that throws.
   After the check, consumers get the full type (no `| undefined`).
   ============================================================ */

type Theme = "light" | "dark";
type ThemeContextValue = { theme: Theme; toggleTheme: () => void };

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));
  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}


/* ============================================================
   CUSTOM HOOKS — RETURN TYPES

   Returning an array: TS infers (boolean | (() => void))[] — a loose array.
   Add `as const` to get a TUPLE: readonly [boolean, () => void].
   ============================================================ */

export function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = () => setOn((v) => !v);
  return [on, toggle] as const;
}


/* ============================================================
   GENERIC COMPONENTS

   A component that works with ANY item type but keeps it type-safe:
   <T,> declares a type parameter; TS infers T from the `items` you pass,
   so renderItem and getKey receive the right type automatically.
   (the comma in <T,> avoids being parsed as JSX in .tsx files)
   ============================================================ */

type ListProps<T> = {
  items: T[];
  getKey: (item: T) => string | number;
  renderItem: (item: T) => ReactNode;
  emptyText?: string;
};

export function List<T,>({ items, getKey, renderItem, emptyText = "No items" }: ListProps<T>) {
  if (items.length === 0) return <p>{emptyText}</p>;
  return <ul>{items.map((item) => <li key={getKey(item)}>{renderItem(item)}</li>)}</ul>;
}

type Product = { sku: string; title: string; price: number };

export function GenericDemo() {
  const products: Product[] = [{ sku: "A1", title: "Apples", price: 40 }];
  return (
    <List
      items={products}
      getKey={(p) => p.sku}                         // p: Product (inferred)
      renderItem={(p) => `${p.title} — ${p.price}`}  // p.titel ❌ would be an error
    />
  );
}


/* ============================================================
   API DATA — DON'T TRUST IT BLINDLY

   `await res.json()` returns `any`. Annotating it (as User[]) is a promise
   you make to TS; nothing checks it at runtime.
   - quick: type the function's return: Promise<User[]>
   - safe: validate with zod and infer the type from the schema
       const UserSchema = z.object({ id: z.number(), name: z.string() });
       type User = z.infer<typeof UserSchema>;
       const users = z.array(UserSchema).parse(await res.json());
   - catch (err) is `unknown`: narrow before using it.
   ============================================================ */

async function getUsers(): Promise<User[]> {
  const res = await fetch("https://jsonplaceholder.typicode.com/users");
  if (!res.ok) throw new Error(`Failed: ${res.status}`);
  return res.json();
}

export function UsersList() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Unknown error"));
  }, []);

  if (error) return <p>⛔ {error}</p>;
  return <List items={users} getKey={(u) => u.id} renderItem={(u) => `${u.name} (${u.email})`} />;
}


/* ============================================================
   GOTCHAS
   - useState([]) -> never[]; always give a generic for empty arrays.
   - useState<User>() without null -> undefined sneaks in; prefer User | null.
   - Non-null assertion (ref.current!) hides real null cases; use ?. or guards.
   - `as SomeType` on API data is not validation.
   - Arrays returned from hooks without `as const` lose their tuple types.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: When do you pass a generic to useState?
   A: When the initial value doesn't describe the full type: null that will
      become an object, empty arrays, literal unions.

   Q: How do you type useReducer actions?
   A: As a discriminated union on `type`; TS narrows each case and catches
      missing payloads and unknown actions.

   Q: How do you type a DOM ref?
   A: useRef<HTMLInputElement>(null); current is HTMLInputElement | null.

   Q: How do you type context so consumers don't deal with undefined?
   A: createContext<T | undefined>(undefined) and a custom hook that throws
      when the value is undefined and returns T.

   Q: How do you write a generic component?
   A: function List<T,>(props: ListProps<T>) — T is inferred from the items
      prop and flows into callbacks like renderItem.

   Q: Is typing fetch results enough?
   A: No, it's only a compile-time assumption. Validate at runtime (zod) when
      the data source isn't fully trusted.
   ============================================================ */
