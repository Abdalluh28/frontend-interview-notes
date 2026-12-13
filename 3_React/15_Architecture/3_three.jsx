// Try it: paste into 0_playground/src/App.jsx and render <AuthFlowApp />
// 15_Architecture 3 — Auth flow end to end, token storage, roles/permissions, app composition (providers)
// Docs: https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html#local-storage | https://reactrouter.com/start/data/routing

import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useState } from "react";

/* ============================================================
   WHERE TO KEEP THE TOKEN — THE SECURITY TRADE-OFF

   localStorage / sessionStorage
     + easy, survives refresh, works with any backend
     - readable by ANY JavaScript on the page -> an XSS bug = stolen token
   Memory (a variable / state)
     + not readable after XSS ends... but lost on refresh -> needs a refresh token
   httpOnly, Secure, SameSite cookie (set by the BACKEND)
     + JavaScript can't read it at all -> XSS can't steal it
     - needs CSRF protection (SameSite=Lax/Strict + CSRF token for unsafe methods),
       backend and frontend on compatible domains, fetch with credentials: "include"

   Common solid setup: short-lived access token in memory + refresh token in
   an httpOnly cookie; on 401 call /auth/refresh, retry the request.
   Whatever you choose: the frontend only HIDES UI; the backend must check
   the token and the permissions on every request.
   ============================================================ */


/* ============================================================
   AUTH = SERVER STATE + A LITTLE CLIENT STATE

   The current user comes from the server -> a QUERY: useQuery(["me"]).
   - on app start: GET /auth/me (cookie or token) -> user or 401
   - login: mutation -> on success set ["me"] in the cache
   - logout: mutation -> remove all other cached data (private!) + set "me" to null
   An AuthProvider/useAuth hook just exposes this nicely to components.

   App start sequence:
     status "pending"   -> full-page spinner (don't flash the login page!)
     user === null      -> public routes / redirect to /login
     user               -> app
   ============================================================ */

// ---------- fake backend ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const USERS = {
  admin: { id: 1, name: "Abdo", role: "admin", permissions: ["orders:read", "orders:cancel", "products:edit"] },
  cashier: { id: 2, name: "Sara", role: "cashier", permissions: ["orders:read"] },
};
let session = null; // pretend this is an httpOnly cookie on the server

const authApi = {
  async me() {
    await sleep(600);
    return session ? USERS[session] : null; // real API: 401 -> return null in the client
  },
  async login({ username }) {
    await sleep(600);
    if (!USERS[username]) throw new Error("Invalid credentials");
    session = username;
    return USERS[username];
  },
  async logout() {
    await sleep(300);
    session = null;
  },
};

// ---------- auth feature: hooks ----------
const meKey = ["auth", "me"];

function useCurrentUser() {
  return useQuery({ queryKey: meKey, queryFn: authApi.me, staleTime: Infinity, retry: false });
}

function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (user) => queryClient.setQueryData(meKey, user), // no extra /me request
  });
}

function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      // forget everything the previous user loaded, EXCEPT the auth query that
      // AuthProvider is observing (clear() would remove it too, and the provider
      // would never see the null -> stuck on the dashboard)
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "auth" });
      queryClient.setQueryData(meKey, null);
      // alternative used by many apps: queryClient.clear() + window.location.assign("/login")
      // (full reload = guaranteed clean memory)
    },
  });
}

// expose a small, stable API to the rest of the app
const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const { data: user, isPending } = useCurrentUser();
  const can = (permission) => !!user?.permissions.includes(permission);

  if (isPending) return <p>⏳ Checking session...</p>; // full-page loader on app start
  return <AuthContext value={{ user, isAuthenticated: !!user, can }}>{children}</AuthContext>;
}

function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}


/* ============================================================
   ROLES & PERMISSIONS IN THE UI

   Check PERMISSIONS ("orders:cancel"), not roles ("admin"), in components:
   roles change, permissions are what the code actually needs.
   - hide/disable buttons: {can("orders:cancel") && <CancelButton />}
   - guard routes: loader/middleware or a <RequirePermission> wrapper
     (11_Routing/2 protected routes)
   - a small <Can permission="..."> component keeps JSX clean
   Again: UI checks are UX only — the API enforces them.
   ============================================================ */

function Can({ permission, children, fallback = null }) {
  const { can } = useAuth();
  return can(permission) ? children : fallback;
}

// ---------- screens ----------
function LoginPage() {
  const login = useLogin();
  const [username, setUsername] = useState("admin");

  return (
    <form onSubmit={(e) => { e.preventDefault(); login.mutate({ username }); }}>
      <h3>Login</h3>
      <select value={username} onChange={(e) => setUsername(e.target.value)}>
        <option value="admin">admin</option>
        <option value="cashier">cashier</option>
        <option value="hacker">hacker (invalid)</option>
      </select>
      <button disabled={login.isPending}>{login.isPending ? "..." : "Login"}</button>
      {login.error && <p style={{ color: "crimson" }}>{login.error.message}</p>}
    </form>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const logout = useLogout();

  return (
    <div>
      <h3>Welcome {user.name} ({user.role})</h3>
      <Can permission="orders:read"><p>📦 Orders list</p></Can>
      <Can permission="orders:cancel" fallback={<p>🔒 You can't cancel orders</p>}>
        <button>Cancel order</button>
      </Can>
      <Can permission="products:edit"><button>Edit products</button></Can>
      <hr />
      <button onClick={() => logout.mutate()}>Logout</button>
    </div>
  );
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Dashboard /> : <LoginPage />; // in a real app: router + protected routes
}


/* ============================================================
   APP COMPOSITION — PROVIDERS ORDER (app/App.jsx)

   Outer providers can't use inner ones, so order by dependency:

   <StrictMode>
     <ErrorBoundary fallback={<FullPageError />}>        catch everything
       <QueryClientProvider client={queryClient}>        server state
         <ThemeProvider>                                  UI prefs
           <AuthProvider>                                 needs React Query
             <RouterProvider router={router} />           pages need auth
             <Toaster />                                  portal (10_.../3)
           </AuthProvider>
         </ThemeProvider>
         <ReactQueryDevtools />
       </QueryClientProvider>
     </ErrorBoundary>
   </StrictMode>

   Keep this in one AppProviders component so tests can reuse it (16_Testing/2).
   ============================================================ */

const queryClient = new QueryClient();

export function AuthFlowApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </QueryClientProvider>
  );
}


/* ============================================================
   GOTCHAS
   - Showing the login page for a split second before /me returns ->
     render a loader while the auth query is pending.
   - Not clearing the cache on logout -> next user sees old data.
   - queryClient.clear() while components still observe a query (the "me"
     query) -> they keep the old data. Remove the other queries instead, or
     clear + hard redirect to /login.
   - Checking `role === "admin"` all over the code -> use permissions + one helper.
   - Storing the user object in localStorage as the "source of truth" ->
     it can be stale or edited; the server is the truth (/me).
   - Two tabs: logging out in one tab doesn't log out the other unless you
     listen (storage event / BroadcastChannel) or refetch /me on focus.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Where should you store auth tokens?
   A: Safest: httpOnly Secure SameSite cookies set by the backend (JS can't
      read them; add CSRF protection). localStorage is simple but exposed to
      XSS. A common pattern: access token in memory + refresh token cookie.

   Q: How do you model the current user?
   A: As server state: a "me" query loaded on startup; login sets it, logout
      removes the rest of the cached data. An AuthProvider exposes user and helpers.

   Q: How do you handle roles in the UI?
   A: Check permissions with a helper/<Can> component to hide or disable UI
      and guard routes — while the backend enforces the same rules.

   Q: How do you order providers?
   A: By dependency: error boundary outermost, then QueryClient, then
      providers that use it (auth), then the router and portals.
   ============================================================ */
