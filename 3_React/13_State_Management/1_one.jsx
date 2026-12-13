// Try it: paste a component into 0_playground/src/App.jsx (zustand is installed there)
// 13_State_Management 1 — Types of state, where each lives, Zustand
// Docs: https://zustand.docs.pmnd.rs | https://react.dev/learn/managing-state

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";

/* ============================================================
   TYPES OF STATE

   By ACCESSIBILITY:
   - LOCAL: needed by one component (or its children) -> useState
   - GLOBAL: needed by many components across the tree -> context / store

   By DOMAIN — the most important split:
   - UI / CLIENT state: lives only in the browser, the app fully owns it
       theme, open modal, selected tab, cart before checkout, form inputs
   - SERVER state: a COPY of data that lives on the server
       products, orders, the current user's profile
     It's different by nature: can be stale, shared with other users, needs
     loading/error states, caching, refetching, invalidation after writes.

   Plus: URL state (filters, page, ids — 11_Routing/2) and FORM state (12_Forms).
   ============================================================ */


/* ============================================================
   WHERE EACH KIND OF STATE GOES (the modern stack)

   local UI state          -> useState / useReducer
   shared UI state, small  -> lift state up, or Context (+ reducer)
   global UI state, big or
   frequently updated      -> Zustand (or Redux Toolkit)
   server state            -> React Query / RTK Query / SWR / router loaders
   shareable UI state      -> URL search params
   form state              -> react-hook-form

   🔥 Biggest mistake: putting SERVER data into Redux/Zustand/Context by hand
   (fetch in useEffect -> dispatch -> store). You rebuild caching, loading,
   refetching badly. Once server state goes to React Query, the remaining
   global CLIENT state is usually small -> Zustand or even Context is enough.
   ============================================================ */


/* ============================================================
   ZUSTAND

   A tiny store library (~1 KB). The store is created OUTSIDE React; the
   create() call returns a HOOK.

       const useCartStore = create((set, get) => ({
         items: [],
         addItem: (item) => set((state) => ({ items: [...state.items, item] })),
       }));

   - state + actions live together in one object
   - set(partial) MERGES at the top level (like old class setState), immutable
   - no Provider needed
   - SELECTORS: useCartStore(s => s.items) -> the component re-renders ONLY
     when that selected value changes (unlike Context, which re-renders all
     consumers on any change — 6_Reducer&Context/3)
   - usable outside React: useCartStore.getState(), useCartStore.setState()
   - middleware: persist (localStorage), devtools (Redux DevTools), immer
   Internally it uses useSyncExternalStore.
   ============================================================ */

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,

      addItem: (product) =>
        set((state) => {
          const existing = state.items.find((i) => i.id === product.id);
          return {
            items: existing
              ? state.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
              : [...state.items, { ...product, qty: 1 }],
          };
        }),
      removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      applyCoupon: (code) => set({ coupon: code }), // merged: items untouched
      clear: () => set({ items: [], coupon: null }),

      // derived value as a function (or compute in a selector)
      total: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
    }),
    { name: "cart-storage" } // localStorage key -> cart survives refresh
  )
);

// selectors as small exported hooks keep components clean
export const useCartCount = () => useCartStore((s) => s.items.reduce((n, i) => n + i.qty, 0));

const PRODUCTS = [
  { id: 1, name: "Mango", price: 60 },
  { id: 2, name: "Apples", price: 40 },
];

function ProductList() {
  const addItem = useCartStore((s) => s.addItem); // actions never change -> never re-renders because of the cart
  console.log("render ProductList");
  return PRODUCTS.map((p) => (
    <button key={p.id} onClick={() => addItem(p)}>Add {p.name}</button>
  ));
}

function CartBadge() {
  const count = useCartCount(); // re-renders only when the count changes
  console.log("render CartBadge");
  return <span> 🛒 {count}</span>;
}

function CartSummary() {
  // selecting several values -> useShallow, so a new object each time doesn't
  // force a re-render when the values are the same
  const { items, removeItem, clear } = useCartStore(
    useShallow((s) => ({ items: s.items, removeItem: s.removeItem, clear: s.clear }))
  );
  const total = useCartStore((s) => s.total());

  return (
    <div>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            {i.name} × {i.qty} <button onClick={() => removeItem(i.id)}>✕</button>
          </li>
        ))}
      </ul>
      <p>Total: {total} EGP</p>
      <button onClick={clear}>Clear</button>
    </div>
  );
}

export function ZustandDemo() {
  return (
    <>
      <ProductList />
      <CartBadge />
      <CartSummary />
      <small>Refresh the page: the cart is still there (persist).</small>
    </>
  );
}

// outside React (e.g. in an API helper or a router loader):
//   useCartStore.getState().clear();
//   const unsub = useCartStore.subscribe((state) => console.log(state.items));


/* ============================================================
   STORE ORGANIZATION
   - one store per domain (useCartStore, useUIStore, useAuthStore), or one
     store built from "slices" for bigger apps
   - keep stores small: client state only
   - in TS: create<CartState>()(...) with an interface for state + actions
   ============================================================ */


/* ============================================================
   GOTCHAS
   - useCartStore() with NO selector -> subscribes to everything -> re-renders
     on any change. Always select.
   - Selector returning a new object/array every time -> infinite re-render
     warning / extra renders -> useShallow, or select pieces separately.
   - Mutating state inside set (state.items.push) -> no update. Return new
     objects (or use the immer middleware).
   - persist + SSR (Next.js): the stored value only exists in the browser ->
     hydration mismatch; render persisted values after mount.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What's the difference between client (UI) state and server state?
   A: Client state is owned by the app (theme, modals, cart draft). Server
      state is a cached copy of remote data that can go stale and needs
      fetching, caching and invalidation — best handled by React Query.

   Q: Where would you put: theme, product list, filters, a form, a modal?
   A: Theme -> context/Zustand; product list -> React Query; filters -> URL;
      form -> react-hook-form; modal open -> local state.

   Q: Why Zustand over Context for global state?
   A: Selectors: components re-render only when the selected slice changes.
      No provider, tiny API, works outside React, middleware like persist.

   Q: How does a Zustand component avoid unnecessary re-renders?
   A: By selecting only what it needs (useStore(s => s.x)), and useShallow
      when selecting several values into an object/array.
   ============================================================ */
