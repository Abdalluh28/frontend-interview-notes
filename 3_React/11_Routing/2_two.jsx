// Try it: paste into 0_playground/src/App.jsx and render <DataRouterApp /> (react-router is installed there)
// 11_Routing 2 — URL as state (search params), loaders, actions, pending UI, protected routes, lazy routes
// Docs: https://reactrouter.com/start/data/data-loading | https://reactrouter.com/start/data/actions | https://reactrouter.com/api/hooks/useSearchParams

import {
  createBrowserRouter, Outlet, Link, Form, redirect,
  useSearchParams, useLoaderData, useNavigation, useActionData,
} from "react-router";
import { RouterProvider } from "react-router/dom";

/* ============================================================
   THE URL AS STATE — SEARCH PARAMS

   Filters, sorting, pagination, selected tab, open item... are UI state that
   users expect to SHARE and keep on refresh/back. Put them in the URL:

       /products?category=fruit&sort=price&page=2

       const [searchParams, setSearchParams] = useSearchParams();
       const sort = searchParams.get("sort") ?? "name";     // always string | null
       setSearchParams({ sort: "price" })                   // replaces ALL params
       setSearchParams(prev => { prev.set("page", "2"); return prev; }) // update one

   Benefits: global (any component reads it), no prop drilling, shareable,
   survives refresh, back button undoes filter changes.
   Rule of thumb: if it's in the address bar, it's state you don't store
   anywhere else -> derive from it.
   ============================================================ */


/* ============================================================
   LOADERS — FETCH DATA BEFORE THE ROUTE RENDERS ("render-as-you-fetch")

   useEffect fetching: render -> effect -> fetch -> render again (waterfall:
   parent fetches, then child mounts and fetches...).
   Loader: the router starts fetching AS SOON AS NAVIGATION STARTS, for all
   matched routes in PARALLEL, and renders the page when the data is ready.

       { path: "products", loader: productsLoader, element: <Products /> }

       async function productsLoader({ params, request }) {
         const url = new URL(request.url);          // read search params here
         return getProducts(url.searchParams.get("category"));
       }

       const products = useLoaderData();            // in the route component

   - loader errors -> the route's errorElement
   - throw redirect("/login") / return redirect(...) to redirect
   - useNavigation().state: "idle" | "loading" | "submitting" -> global spinner
   - loaders re-run when the URL (including search params) changes and after actions

   Loaders + React Query: loader calls queryClient.ensureQueryData(...) to
   prefetch, the component uses useQuery for caching (14_React_Query).
   ============================================================ */


/* ============================================================
   ACTIONS — HANDLE WRITES (form submissions)

   <Form method="post"> submits to the route's action (no fetch code, no
   onSubmit, no preventDefault). After the action finishes, the router
   RE-RUNS the loaders -> UI shows fresh data automatically.

       async function action({ request }) {
         const data = Object.fromEntries(await request.formData());
         if (!data.name) return { error: "Name is required" };   // -> useActionData()
         await createProduct(data);
         return redirect("/products");
       }
   ============================================================ */

// ---------- fake API ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let PRODUCTS = [
  { id: 1, name: "Mango", category: "fruit", price: 60 },
  { id: 2, name: "Apple", category: "fruit", price: 40 },
  { id: 3, name: "Tomato", category: "vegetable", price: 15 },
  { id: 4, name: "Cucumber", category: "vegetable", price: 10 },
];
let currentUser = null; // fake auth

// ---------- loaders & actions ----------
async function productsLoader({ request }) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category");
  await sleep(600);
  return category ? PRODUCTS.filter((p) => p.category === category) : PRODUCTS;
}

async function newProductAction({ request }) {
  const data = Object.fromEntries(await request.formData());
  await sleep(600);
  if (!data.name || !data.price) return { error: "Name and price are required" };
  PRODUCTS = [...PRODUCTS, { id: Date.now(), name: data.name, category: data.category, price: Number(data.price) }];
  return redirect("/products");
}

function requireAuth() {
  if (!currentUser) throw redirect("/login"); // protected route, checked BEFORE rendering
  return currentUser;
}

async function loginAction({ request }) {
  const data = Object.fromEntries(await request.formData());
  currentUser = { name: data.name || "Guest" };
  return redirect("/admin");
}

// ---------- components ----------
function Layout() {
  const navigation = useNavigation();
  return (
    <div>
      <nav style={{ display: "flex", gap: 12 }}>
        <Link to="/products">Products</Link>
        <Link to="/products/new">New product</Link>
        <Link to="/admin">Admin (protected)</Link>
      </nav>
      {navigation.state !== "idle" && <p>⏳ {navigation.state}...</p>} {/* global pending UI */}
      <Outlet />
    </div>
  );
}

function Products() {
  const products = useLoaderData(); // already loaded, no loading state here
  const [searchParams, setSearchParams] = useSearchParams();
  const sort = searchParams.get("sort") ?? "name";
  const category = searchParams.get("category") ?? "";

  // sorting is DERIVED from the URL, no useState
  const sorted = [...products].sort((a, b) => (sort === "price" ? a.price - b.price : a.name.localeCompare(b.name)));

  function update(key, value) {
    setSearchParams((prev) => {
      value ? prev.set(key, value) : prev.delete(key);
      return prev;
    });
  }

  return (
    <>
      <select value={category} onChange={(e) => update("category", e.target.value)}>
        <option value="">All</option>
        <option value="fruit">Fruit</option>
        <option value="vegetable">Vegetables</option>
      </select>
      <select value={sort} onChange={(e) => update("sort", e.target.value)}>
        <option value="name">Name</option>
        <option value="price">Price</option>
      </select>
      <ul>{sorted.map((p) => <li key={p.id}>{p.name} — {p.price} EGP</li>)}</ul>
      <small>Look at the address bar, refresh, or press back 👆</small>
    </>
  );
}

function NewProduct() {
  const actionData = useActionData();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <Form method="post">
      <input name="name" placeholder="Name" />
      <input name="price" type="number" placeholder="Price" />
      <select name="category">
        <option value="fruit">Fruit</option>
        <option value="vegetable">Vegetable</option>
      </select>
      <button disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save"}</button>
      {actionData?.error && <p style={{ color: "crimson" }}>{actionData.error}</p>}
    </Form>
  );
}

function Login() {
  return (
    <Form method="post">
      <p>You must log in to see /admin</p>
      <input name="name" placeholder="Your name" />
      <button>Login</button>
    </Form>
  );
}

function Admin() {
  const user = useLoaderData();
  return <h3>🔐 Admin — welcome {user.name}</h3>;
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <p>Something went wrong</p>,
    children: [
      { index: true, loader: () => redirect("/products") },
      { path: "products", loader: productsLoader, element: <Products /> },
      { path: "products/new", action: newProductAction, element: <NewProduct /> },
      { path: "login", action: loginAction, element: <Login /> },
      { path: "admin", loader: requireAuth, element: <Admin /> },
      // LAZY ROUTE: code + loader downloaded only when the route is visited
      // { path: "reports", lazy: () => import("./pages/Reports") },   // module exports Component, loader...
    ],
  },
]);

export function DataRouterApp() {
  return <RouterProvider router={router} />;
}


/* ============================================================
   PROTECTED ROUTES — 2 WAYS

   1. In a LOADER (data mode): throw redirect("/login") before anything
      renders (above). No flash of protected content, works for every child
      route if put on a parent layout route.

   2. As a WRAPPER COMPONENT (declarative mode / client-only auth):
        function ProtectedRoute({ children }) {
          const { isAuthenticated, isLoading } = useAuth();
          const location = useLocation();
          if (isLoading) return <FullPageSpinner />;
          if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
          return children;
        }
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}> ...</Route>
      After login: navigate(location.state?.from ?? "/") to go back where they were.

   Frontend protection is only UX. The API must check the token on every
   request — anyone can edit JS in the browser.

   v8: middleware is enabled by default -> another place for auth checks that
   run before loaders of child routes.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - searchParams.get returns string | null -> convert numbers, give defaults.
   - setSearchParams({ a }) drops other params -> use the callback form.
   - Don't copy search params into useState -> two sources of truth.
   - Loaders run outside React: no hooks inside them.
   - Keep loaders fast or show pending UI; slow loaders delay navigation.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Why store filters/sorting/pagination in the URL?
   A: Shareable, bookmarkable, survives refresh, back button works, and any
      component can read it without prop drilling or global state.

   Q: What is a loader and why is it better than fetching in useEffect?
   A: A function the router calls when navigation starts; data for all
      matched routes loads in parallel before render, avoiding waterfalls and
      loading-state boilerplate.

   Q: What is an action?
   A: A route function that handles <Form> submissions; after it runs, the
      router revalidates loaders so the UI shows fresh data.

   Q: How do you protect routes?
   A: Redirect in a loader/middleware before rendering (data mode), or a
      wrapper component that renders <Navigate to="/login"> when not
      authenticated. The backend must still verify every request.

   Q: How do you show a loading indicator during navigation?
   A: useNavigation().state ("loading" / "submitting").
   ============================================================ */
