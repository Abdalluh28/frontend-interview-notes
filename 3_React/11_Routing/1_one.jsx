// Try it: paste into 0_playground/src/App.jsx and render <RoutingBasicsApp /> (react-router is installed there)
// 11_Routing 1 — SPA routing, React Router modes, nested routes & layouts, params, navigation
// Docs: https://reactrouter.com/start/modes | https://reactrouter.com/start/data/routing

import { createBrowserRouter, Outlet, Link, NavLink, useParams, useNavigate, Navigate, useLoaderData, useRouteError, isRouteErrorResponse } from "react-router";
import { RouterProvider } from "react-router/dom";

/* ============================================================
   SPA ROUTING — WHAT A ROUTER DOES

   Multi-page app: every link asks the server for a new HTML page (full reload).
   Single-page app: ONE HTML page; JavaScript changes what's rendered based on
   the URL, without reloading:
   - <Link> intercepts the click and calls history.pushState (URL changes, no request)
   - the router listens to URL changes and renders the matching components
   - back/forward buttons work because the router listens to popstate

   Why the URL matters: shareable links, bookmarks, back button, and it's a
   free global state store (11_Routing/2).

   Deploying an SPA: the server must return index.html for ALL paths
   (Netlify _redirects / Vercel rewrites), or a refresh on /orders gives 404.
   ============================================================ */


/* ============================================================
   REACT ROUTER — VERSIONS & MODES (v8, June 2026)

   v6 -> v7 merged Remix into React Router; v8 is a small "boring" release:
   - package: `react-router` only. `react-router-dom` is gone in v8;
     DOM-only APIs (RouterProvider) come from "react-router/dom".
   - needs React 19.2.7+, Node 22.22+ (and Vite 7+ for framework mode).

   Three ways to use it (pick one per app):
   1. DECLARATIVE: <BrowserRouter><Routes><Route path element /></Routes>
      -> just matching URLs to components. Most older code looks like this.
   2. DATA: createBrowserRouter([...routes]) + <RouterProvider>
      -> adds loaders, actions, pending UI, errorElement. (used in this folder)
   3. FRAMEWORK: Vite plugin + file-based routes, SSR, type-safe routes
      -> React Router as a full framework (the old Remix). Alternative to Next.js.
   ============================================================ */


/* ============================================================
   NESTED ROUTES & LAYOUTS

   Routes are a TREE. A parent route renders the shared layout and an
   <Outlet /> where the matching CHILD route renders.

       /                 -> AppLayout > Home
       /orders           -> AppLayout > Orders
       /orders/42        -> AppLayout > OrderDetails (id = "42")
       /settings/profile -> AppLayout > Settings > Profile

   - index: true      -> the default child at the parent's path ("/")
   - path: "*"        -> catch-all (404)
   - layout route without `path` -> only wraps children with UI
   - errorElement     -> rendered instead of the route if its loader/render throws
                         (a built-in error boundary per route — 10_Errors.../1)
   ============================================================ */

function AppLayout() {
  const linkStyle = ({ isActive }) => ({ fontWeight: isActive ? "bold" : "normal", marginRight: 12 });
  return (
    <div>
      <nav style={{ borderBottom: "1px solid #ccc", paddingBottom: 8 }}>
        <NavLink to="/" end style={linkStyle}>Home</NavLink>        {/* `end`: active only on exactly "/" */}
        <NavLink to="/orders" style={linkStyle}>Orders</NavLink>    {/* NavLink knows if it's active */}
        <NavLink to="/settings" style={linkStyle}>Settings</NavLink>
        <Link to="/nope">404 link</Link> | <Link to="/orders/99">Missing order</Link>
      </nav>
      <main style={{ padding: 8 }}>
        <Outlet /> {/* child route renders here */}
      </main>
    </div>
  );
}

function Home() {
  return <h2>Home</h2>;
}

const ORDERS = [{ id: 1, item: "Mango" }, { id: 2, item: "Apples" }];

function Orders() {
  return (
    <>
      <h2>Orders</h2>
      <ul>
        {ORDERS.map((o) => (
          <li key={o.id}><Link to={`${o.id}`}>Order #{o.id}</Link></li> // relative link -> /orders/1
        ))}
      </ul>
    </>
  );
}

// loader: runs before the route renders (more in 2_two.jsx)
function orderLoader({ params }) {
  const order = ORDERS.find((o) => o.id === Number(params.orderId)); // params are STRINGS
  if (!order) throw new Response("Order not found", { status: 404 }); // -> errorElement
  return order;
}

function OrderDetails() {
  const { orderId } = useParams(); // the same params inside components: "1", "2" (strings)
  const order = useLoaderData();
  const navigate = useNavigate();
  console.log("orderId param:", orderId);

  return (
    <>
      <h3>Order #{order.id}: {order.item}</h3>
      <button onClick={() => navigate(-1)}>← Back</button>               {/* like the browser back button */}
      <button onClick={() => navigate("/orders", { replace: true })}>All orders</button>
    </>
  );
}

function Settings() {
  return (
    <>
      <h2>Settings</h2>
      <NavLink to="profile">Profile</NavLink> | <NavLink to="security">Security</NavLink>
      <Outlet /> {/* nested again */}
    </>
  );
}

function ErrorPage() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) ? `${error.status} — ${error.data}` : error.message;
  return (
    <div>
      <h2>⛔ Oops</h2>
      <p>{message}</p>
      <Link to="/">Go home</Link>
    </div>
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      { path: "orders", element: <Orders /> },
      { path: "orders/:orderId", loader: orderLoader, element: <OrderDetails />, errorElement: <ErrorPage /> }, // error stays inside the layout
      {
        path: "settings",
        element: <Settings />,
        children: [
          { index: true, element: <Navigate to="profile" replace /> }, // redirect /settings -> /settings/profile
          { path: "profile", element: <p>Profile settings</p> },
          { path: "security", element: <p>Security settings</p> },
        ],
      },
      { path: "*", element: <p>404 — page not found</p> },
    ],
  },
]);

export function RoutingBasicsApp() {
  return <RouterProvider router={router} />;
}

/* Same tree in DECLARATIVE mode (what you'll see in many codebases):

   <BrowserRouter>
     <Routes>
       <Route element={<AppLayout />}>
         <Route index element={<Home />} />
         <Route path="orders" element={<Orders />} />
         <Route path="orders/:orderId" element={<OrderDetails />} />
         <Route path="*" element={<NotFound />} />
       </Route>
     </Routes>
   </BrowserRouter>
*/


/* ============================================================
   NAVIGATION CHEAT SHEET
   <Link to="/orders">                  normal link (no reload)
   <NavLink to="/orders">               + isActive / isPending for styling
   navigate("/orders")                  programmatic (after submit, login...)
   navigate(-1)                         back
   navigate(to, { replace: true })      replace history entry (no "back" to it)
   navigate(to, { state: { from } })    pass hidden state -> useLocation().state
   <Navigate to="/login" replace />     redirect while rendering
   redirect("/login")                   redirect from a loader/action (2_two.jsx)
   Relative paths ("profile", "..") resolve from the current ROUTE, not the URL.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - useParams values are strings: Number(orderId) before comparing to ids.
   - <a href> instead of <Link> -> full page reload, state lost.
   - Forgetting <Outlet /> in a layout -> child routes never show.
   - NavLink to="/" is active on every page without `end`.
   - Hooks like useNavigate only work INSIDE the router.
   - Imports from "react-router-dom" -> replace with "react-router" in v8.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: How does client-side routing work?
   A: Links call history.pushState instead of requesting a new page; the
      router listens to URL changes and renders the components matching the
      path, without a full reload.

   Q: What is a nested route / Outlet?
   A: Routes form a tree; a parent renders shared layout and <Outlet /> marks
      where the matched child route renders.

   Q: Link vs NavLink vs useNavigate?
   A: Link for normal navigation, NavLink when the link must know if it's
      active, useNavigate for navigating from code (after submit, login...).

   Q: What are the React Router modes?
   A: Declarative (Routes/Route), Data (createBrowserRouter with loaders,
      actions, errorElement) and Framework (file routes, SSR, type safety).

   Q: Why does refreshing /orders give 404 after deploying?
   A: The server looks for a file at /orders. Configure it to serve
      index.html for all routes so the client router can handle them.
   ============================================================ */
