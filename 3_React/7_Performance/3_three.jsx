// Try it: paste a component into 0_playground/src/App.jsx
// 7_Performance 3 — Code splitting, lazy + Suspense, long lists, debouncing, React Compiler
// Docs: https://react.dev/reference/react/lazy | https://react.dev/reference/react/Suspense | https://react.dev/learn/react-compiler

import { lazy, Suspense, useState, useEffect, useMemo } from "react";

/* ============================================================
   BUNDLE SIZE & CODE SPLITTING

   A Vite/webpack build puts all your JS into one (or few) bundle(s).
   The user downloads and parses ALL of it before seeing the app, even pages
   they never visit. Big bundle = slow first load, especially on mobile.

   CODE SPLITTING = split the bundle into chunks loaded ON DEMAND.
   The bundler creates a separate chunk for every dynamic import():

       import("./pages/Dashboard")   // -> Dashboard-[hash].js, loaded when called

   In React:
       const Dashboard = lazy(() => import("./pages/Dashboard"));
       <Suspense fallback={<Spinner />}><Dashboard /></Suspense>

   - lazy() takes a function returning a Promise of a module with a DEFAULT
     export component.
   - the first time <Dashboard /> renders, React starts loading the chunk and
     the closest <Suspense> shows its fallback until it's ready.
   - declare lazy components at the TOP LEVEL of a module, never inside a
     component (it would reset state on every render).

   Where to split:
   - ROUTES first (most impact): each page is its own chunk.
   - big rarely-used components: charts, editors, maps, modals, admin areas.
   - heavy libraries loaded only when needed: const { jsPDF } = await import("jspdf").
   ============================================================ */

// simulate a lazily-loaded module (in a real app: lazy(() => import("./Chart")))
const HeavyChart = lazy(
  () =>
    new Promise((resolve) =>
      setTimeout(() => resolve({ default: () => <p>📈 Heavy chart loaded</p> }), 1500)
    )
);

export function LazyDemo() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(true)}>Show chart</button>
      {show && (
        <Suspense fallback={<p>Loading chart...</p>}>
          <HeavyChart />
        </Suspense>
      )}
    </>
  );
}

/* Route-based splitting with React Router (11_Routing):

   const Home = lazy(() => import("./pages/Home"));
   const Admin = lazy(() => import("./pages/Admin"));

   <Suspense fallback={<FullPageSpinner />}>
     <Routes>
       <Route path="/" element={<Home />} />
       <Route path="/admin" element={<Admin />} />
     </Routes>
   </Suspense>

   Check the result: `npm run build` prints every chunk and its size.
   Tools: rollup-plugin-visualizer / vite-bundle-visualizer to see what's big.
*/


/* ============================================================
   LONG LISTS — VIRTUALIZATION

   Rendering 10,000 rows = 10,000 DOM nodes -> slow render, slow scroll,
   high memory. memo doesn't help: the first render is the problem.

   VIRTUALIZATION (windowing): render only the rows visible in the viewport
   (+ a small buffer), and fake the full height with padding/absolute
   positioning. Scrolling swaps which rows are rendered.

   Libraries: TanStack Virtual (@tanstack/react-virtual), react-window,
   react-virtuoso. Alternatives: pagination, infinite scroll.
   Below: a tiny hand-made version to understand the idea.
   ============================================================ */

const ROWS = Array.from({ length: 10000 }, (_, i) => `Row #${i}`);
const ROW_HEIGHT = 24;
const VIEW_HEIGHT = 200;

export function VirtualList() {
  const [scrollTop, setScrollTop] = useState(0);

  const start = Math.floor(scrollTop / ROW_HEIGHT);
  const visibleCount = Math.ceil(VIEW_HEIGHT / ROW_HEIGHT) + 2; // +buffer
  const visible = ROWS.slice(start, start + visibleCount);

  return (
    <div
      style={{ height: VIEW_HEIGHT, overflow: "auto", border: "1px solid #ccc" }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <div style={{ height: ROWS.length * ROW_HEIGHT, position: "relative" }}>
        {visible.map((row, i) => (
          <div key={start + i} style={{ position: "absolute", top: (start + i) * ROW_HEIGHT, height: ROW_HEIGHT }}>
            {row}
          </div>
        ))}
      </div>
      {/* only ~10 DOM rows exist at any time, out of 10,000 */}
    </div>
  );
}


/* ============================================================
   DEBOUNCING FREQUENT WORK

   Search-as-you-type: don't filter/fetch on every keystroke, wait until the
   user stops typing for X ms. A small custom hook:
   ============================================================ */

function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // each keystroke cancels the previous timer
  }, [value, delay]);
  return debounced;
}

export function DebouncedSearch() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const results = useMemo(() => {
    console.log("filtering for:", debouncedQuery);
    return ROWS.filter((r) => r.includes(debouncedQuery)).slice(0, 5);
  }, [debouncedQuery]);

  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="type a number" />
      <ul>{results.map((r) => <li key={r}>{r}</li>)}</ul>
    </>
  );
}

/* Debounce vs useDeferredValue (3_How_React_Works/4):
   - debounce WAITS a fixed time; good for network requests (fewer calls).
   - useDeferredValue doesn't wait; React renders the slow part as soon as
     it can and interrupts it if a new keystroke arrives. Good for slow
     RENDERING, not for limiting requests. */


/* ============================================================
   REACT COMPILER

   A build-time tool (Babel plugin; v1.0 released in Oct 2025) that
   analyzes your components and adds memoization AUTOMATICALLY — like
   wrapping values in useMemo, functions in useCallback and components in
   memo, but finer-grained.

   - works only if your code follows the Rules of React (pure render, no
     mutating props/state, rules of hooks). That's why those rules matter.
   - with it you mostly stop writing memo/useMemo/useCallback by hand.
   - you still need: moving state down, code splitting, virtualization,
     good data fetching — the compiler doesn't fix architecture.
   - Next.js and Vite templates can enable it; the eslint plugin
     (eslint-plugin-react-hooks) reports code it can't optimize.
   ============================================================ */


/* ============================================================
   OTHER THINGS THAT MATTER IN REAL APPS
   - Images: right size, modern formats (webp/avif), loading="lazy".
   - Don't import a whole library for one function (lodash -> lodash-es or
     native code, moment -> date-fns / dayjs).
   - Server state with caching (React Query) avoids refetching on every mount.
   - Prefetch the next route's chunk on hover when navigation is predictable.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - lazy() inside a component -> new component every render -> remount.
   - lazy requires a DEFAULT export (or map it: import("./X").then(m => ({ default: m.X }))).
   - A Suspense too high in the tree replaces the whole page with a spinner;
     place boundaries where a loading state makes sense.
   - Chunk load can fail (new deploy, network) -> wrap in an Error Boundary
     (10_Errors&Suspense&Portals).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is code splitting and how do you do it in React?
   A: Splitting the bundle into chunks loaded on demand. Use dynamic
      import() with React.lazy and wrap the lazy component in Suspense.
      Start with route-based splitting.

   Q: How do you render a list of 10,000 items efficiently?
   A: Virtualization: render only visible rows (TanStack Virtual,
      react-window), or use pagination / infinite scroll.

   Q: Debounce vs useDeferredValue?
   A: Debounce delays work by a fixed time (good to reduce requests).
      useDeferredValue lets React render the slow part with lower priority
      and interrupt it (good for slow rendering).

   Q: What is the React Compiler?
   A: A build-time compiler that automatically memoizes components and
      values, removing most manual memo/useMemo/useCallback. It requires
      code that follows the Rules of React.

   Q: How do you find what makes the bundle big?
   A: Look at the build output and use a bundle visualizer; then lazy-load
      heavy parts and replace or trim heavy libraries.
   ============================================================ */
