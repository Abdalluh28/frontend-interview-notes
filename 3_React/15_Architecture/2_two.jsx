// Try it: paste into 0_playground/src/App.jsx and render <ApiLayerDemo />
// 15_Architecture 2 — API layer: one HTTP client, services per feature, errors, auth header, env variables
// Docs: https://vite.dev/guide/env-and-mode | https://tanstack.com/query/latest/docs/framework/react/guides/query-functions

import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";

/* ============================================================
   THE LAYERS (from the component down to the network)

   Component            const { data } = useProducts(filters)
     │
   Query hooks          features/products/api/products.queries.js
     │                  keys, queryOptions, useProducts, useCreateProduct
     │
   Service / fetchers   features/products/api/products.api.js
     │                  getProducts(filters), createProduct(data)  -> plain async functions
     │
   HTTP client          shared/lib/apiClient.js
                        base URL, JSON, auth token, timeouts, error normalization

   Why:
   - components never call fetch directly and never know URLs
   - changing the backend (URL, headers, Spring Boot error format) = one file
   - fetchers are plain functions -> reusable in loaders, tests, prefetching
   ============================================================ */


/* ============================================================
   1. THE HTTP CLIENT (shared/lib/apiClient.js)

   A small wrapper around fetch (or an axios instance with interceptors).
   Responsibilities:
   - base URL from env
   - JSON body + headers
   - attach the auth token
   - throw a consistent ApiError for non-2xx (fetch doesn't throw by itself)
   - handle 401 globally (logout / refresh token)
   - support AbortSignal (React Query passes `signal`)
   ============================================================ */

export class ApiError extends Error {
  constructor(message, { status, details } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details; // e.g. field errors from the backend -> setError in forms
  }
}

const API_URL = import.meta.env.VITE_API_URL ?? "https://api.example.com"; // from .env

let getToken = () => null; // set by the auth layer (keeps this file independent from React)
let onUnauthorized = () => {};
export function configureApiClient(options) {
  getToken = options.getToken ?? getToken;
  onUnauthorized = options.onUnauthorized ?? onUnauthorized;
}

export async function apiClient(path, { method = "GET", body, params, signal, headers } = {}) {
  const url = new URL(path, API_URL);
  Object.entries(params ?? {}).forEach(([k, v]) => v != null && v !== "" && url.searchParams.set(k, v));

  const token = getToken();
  const res = await fetch(url, {
    method,
    signal,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) onUnauthorized();

  const data = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    // normalize the backend's error format in ONE place
    // (e.g. Spring Boot: { message, errors: [{ field, defaultMessage }] })
    throw new ApiError(data?.message ?? `Request failed (${res.status})`, {
      status: res.status,
      details: data?.errors,
    });
  }
  return data;
}

// shortcuts
apiClient.get = (path, opts) => apiClient(path, { ...opts, method: "GET" });
apiClient.post = (path, body, opts) => apiClient(path, { ...opts, method: "POST", body });
apiClient.put = (path, body, opts) => apiClient(path, { ...opts, method: "PUT", body });
apiClient.delete = (path, opts) => apiClient(path, { ...opts, method: "DELETE" });

/* axios version of the same idea:
     const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });
     api.interceptors.request.use((config) => { config.headers.Authorization = `Bearer ${token}`; return config; });
     api.interceptors.response.use((r) => r.data, (error) => { if (error.response?.status === 401) logout(); return Promise.reject(normalize(error)); });
*/


/* ============================================================
   2. SERVICES / FETCHERS (features/<feature>/api/<feature>.api.js)
   Plain async functions, one per endpoint. Map backend shapes to what the
   UI wants here if they differ (dates, naming, nested DTOs).
   ============================================================ */

// using a public demo API so the example really runs
const DEMO_URL = "https://jsonplaceholder.typicode.com/";

export const usersApi = {
  getUsers: ({ signal } = {}) => apiClient.get(new URL("users", DEMO_URL).href, { signal }),
  getUser: (id, { signal } = {}) => apiClient.get(new URL(`users/${id}`, DEMO_URL).href, { signal }),
  getMissing: ({ signal } = {}) => apiClient.get(new URL("users/9999", DEMO_URL).href, { signal }), // -> 404 ApiError
};


/* ============================================================
   3. QUERY HOOKS (features/<feature>/api/<feature>.queries.js)
   Keys + queryOptions + hooks (14_React_Query/2). Components only see these.
   ============================================================ */

export const userKeys = {
  all: ["users"],
  detail: (id) => ["users", id],
};

export function useUsers() {
  return useQuery({
    queryKey: userKeys.all,
    queryFn: ({ signal }) => usersApi.getUsers({ signal }),
    select: (users) => users.map((u) => ({ id: u.id, name: u.name, company: u.company.name })), // UI shape
  });
}

export function useMissingUser() {
  return useQuery({
    queryKey: ["users", "missing"],
    queryFn: ({ signal }) => usersApi.getMissing({ signal }),
    retry: (count, error) => error.status >= 500 && count < 2, // don't retry 4xx
  });
}


/* ============================================================
   4. COMPONENTS — no URLs, no fetch, no error parsing
   ============================================================ */

function UsersList() {
  const { data, isPending, error } = useUsers();
  if (isPending) return <p>Loading users...</p>;
  if (error) return <p>⛔ {error.message}</p>;
  return <ul>{data.slice(0, 4).map((u) => <li key={u.id}>{u.name} — {u.company}</li>)}</ul>;
}

function MissingUser() {
  const { error, isPending } = useMissingUser();
  if (isPending) return <p>Loading missing user...</p>;
  return error && <p>⛔ {error.name} {error.status}: {error.message}</p>;
}

const queryClient = new QueryClient();

export function ApiLayerDemo() {
  return (
    <QueryClientProvider client={queryClient}>
      <UsersList />
      <MissingUser />
    </QueryClientProvider>
  );
}


/* ============================================================
   ENVIRONMENT VARIABLES (Vite)

   .env                 VITE_API_URL=http://localhost:8080/api
   .env.production      VITE_API_URL=https://api.myapp.com
   import.meta.env.VITE_API_URL     only VITE_-prefixed vars reach the client
   import.meta.env.MODE / DEV / PROD

   🔥 Everything in the frontend bundle is PUBLIC. Never put secrets (DB
   passwords, private API keys, JWT secrets) in VITE_ variables. Secrets stay
   on the backend. Commit .env.example, not .env.

   Dev proxy to avoid CORS with a local backend (Spring Boot on :8080):
       server: { proxy: { "/api": "http://localhost:8080" } }   // vite.config.js
   ============================================================ */


/* ============================================================
   GOTCHAS
   - fetch resolves on 404/500 -> always check res.ok (done once in the client).
   - Spreading try/catch + toasts in every component -> handle errors in one
     place: the client normalizes, React Query exposes `error`, a global
     QueryCache/MutationCache onError can show toasts.
   - Importing React (hooks, context) into the API client -> keep it plain JS;
     inject the token getter (configureApiClient) instead.
   - Retrying 4xx errors is useless (bad request won't fix itself).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: How do you organize API calls in a React app?
   A: A single HTTP client (base URL, headers, token, error normalization),
      per-feature service functions for endpoints, and React Query hooks on
      top. Components use only the hooks.

   Q: Why a custom error class?
   A: One predictable shape (message, status, field details) no matter how the
      backend formats errors, so UI code and retry logic can rely on it.

   Q: Can you store an API secret in a VITE_ env variable?
   A: No. All frontend env values end up in the public bundle. Secrets belong
      on the server.

   Q: How do you avoid CORS problems in development?
   A: Use Vite's dev server proxy (or configure CORS on the backend).
   ============================================================ */
