// Try it: paste into 0_playground/src/App.jsx and render <ReactQueryBasics /> (@tanstack/react-query is installed there)
// 14_React_Query 1 — Why, how the cache works, useQuery, query keys, status vs fetchStatus, staleTime / gcTime
// Docs: https://tanstack.com/query/latest/docs/framework/react/overview | https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults
// (merged & corrected from 16_UDKJS/7_javascript_info/2_React_Query)

import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState } from "react";

/* ============================================================
   WHY REACT QUERY (TanStack Query)

   Fetching in useEffect (4_Effects/2) means handling by hand: loading state,
   error state, race conditions, caching, refetching, deduping, retries...
   React Query is a SERVER STATE manager (13_State_Management/1): it owns a
   CACHE of server data and keeps it fresh.

   You get: caching, request deduplication, background refetching, stale-
   while-revalidate, retries, pagination & infinite scroll, mutations with
   cache updates, optimistic updates, prefetching, offline support, devtools.
   ============================================================ */


/* ============================================================
   ARCHITECTURE

   QueryClient = the manager of all server state. It holds:
   1. QueryCache: one QUERY object per query key (data, error, status, promise...)
   2. MutationCache: the mutations

   One query object, many OBSERVERS: every component calling useQuery with
   the same key is an observer of the same query.

   Full GET lifecycle:
   1. a component calls useQuery({ queryKey, queryFn }) -> becomes an observer
   2. the QueryClient looks for the key in the cache
   3. not found -> a Query object is created and the request starts
      (the query stores the PROMISE internally)
   4. another component asks for the same key while it's loading -> it gets
      the SAME promise -> only ONE request (deduplication)
   5. data arrives -> the query is updated -> all observers are notified ->
      the components re-render with the data
   ============================================================ */


/* ============================================================
   useQuery

       const { data, error, status, fetchStatus, isPending, isFetching, refetch } = useQuery({
         queryKey: ["students"],     // WHICH data (cache key)
         queryFn: getStudents,       // HOW to get it (must return a promise, throw on error)
       });

   Meaning: "Subscribe this component to the query ["students"]. If it needs
   data, use getStudents. Keep me updated whenever it changes."

   queryFn rules:
   - must THROW on failure (fetch doesn't throw on 404/500 -> check res.ok)
   - keep it pure: no toasts, no navigation, no setState inside
   - it receives { queryKey, signal } -> pass signal to fetch for cancellation
   ============================================================ */


/* ============================================================
   QUERY KEYS

   An array that uniquely identifies a piece of server state:
       ["students"]                         all students
       ["students", studentId]              one student
       ["students", { page, sort, search }] a filtered list (objects are fine;
                                             key order inside objects doesn't matter)

   RULE: everything the queryFn depends on goes in the key. When the key
   changes, it's a different query -> React Query fetches it (and caches
   each one separately). This replaces the dependency array of useEffect.

   Keys are hierarchical: invalidating ["students"] also matches
   ["students", 1] and ["students", { page: 2 }] (3_three.jsx).
   ============================================================ */


/* ============================================================
   status vs fetchStatus  (two different questions)

   status — "do we have DATA?"
     "pending"  no data yet           (isPending)
     "error"    the query failed      (isError)
     "success"  we have data          (isSuccess)

   fetchStatus — "is the queryFn RUNNING?"
     "fetching" request in flight     (isFetching)
     "paused"   wanted to fetch but offline
     "idle"     not fetching

   They combine: status "success" + fetchStatus "fetching" = we show cached
   data while a background refetch runs (stale-while-revalidate).

   isLoading = isPending && isFetching -> first load, nothing to show yet
   Typical UI: isPending -> spinner/skeleton; isError -> error; else data.
   Show a small indicator for isFetching (background refresh).
   ============================================================ */


/* ============================================================
   staleTime vs gcTime  (+ defaults you must know)

   staleTime (default 0): how long data is FRESH.
     fresh -> React Query never refetches it, just serves the cache
     stale -> still served from the cache, but React Query is ALLOWED to
              refetch on the triggers below
   gcTime (default 5 min): how long an INACTIVE query (no observers left)
     stays in memory before being garbage-collected.

   Automatic refetch triggers (for STALE queries):
     refetchOnMount, refetchOnWindowFocus, refetchOnReconnect (all true by default)
   Manual / timed:
     refetch(), refetchInterval: 5000 (polling), queryClient.invalidateQueries()

   staleTime vs refetchInterval: staleTime only GIVES PERMISSION to refetch
   when a trigger happens; refetchInterval actively refetches every X ms.

   Other defaults: failed queries retry 3 times with exponential backoff;
   structural sharing keeps unchanged parts of data referentially equal.

   Common setting: a global staleTime of 30–60s in the QueryClient so data
   isn't refetched on every mount/focus.
   ============================================================ */

// ---------- fake API ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let requestCount = 0;
const STUDENTS = [
  { id: 1, name: "Ali", track: "Frontend" },
  { id: 2, name: "Sara", track: "Backend" },
  { id: 3, name: "Omar", track: "Frontend" },
];

async function getStudents() {
  requestCount++;
  console.log(`🌐 GET /students (request #${requestCount})`);
  await sleep(800);
  return STUDENTS.map((s) => ({ ...s, fetchedAt: new Date().toLocaleTimeString() }));
}

async function getStudent({ queryKey, signal }) {
  const [, id] = queryKey; // ["students", id]
  console.log(`🌐 GET /students/${id}`, signal ? "(abortable)" : "");
  await sleep(600);
  const student = STUDENTS.find((s) => s.id === id);
  if (!student) throw new Error(`Student ${id} not found`); // throw -> status "error"
  return student;
}

// ---------- components ----------
function StudentCount() {
  const { data, isPending } = useQuery({ queryKey: ["students"], queryFn: getStudents });
  return <p>Count: {isPending ? "…" : data.length}</p>; // 2nd observer, same query -> no extra request
}

function StudentList({ onSelect }) {
  const { data, error, isPending, isFetching, status, fetchStatus, refetch } = useQuery({
    queryKey: ["students"],
    queryFn: getStudents,
    staleTime: 10_000, // fresh for 10s: switching tabs/remounting in that time = no request
  });

  if (isPending) return <p>Loading students...</p>;
  if (error) return <p>⛔ {error.message}</p>;

  return (
    <div>
      <small>status: {status} | fetchStatus: {fetchStatus} {isFetching && "🔄"}</small>
      <ul>
        {data.map((s) => (
          <li key={s.id}>
            <button onClick={() => onSelect(s.id)}>{s.name}</button> — fetched at {s.fetchedAt}
          </li>
        ))}
      </ul>
      <button onClick={() => refetch()}>Refetch</button>
    </div>
  );
}

function StudentDetails({ id }) {
  const { data, error, isPending } = useQuery({
    queryKey: ["students", id], // id in the key -> one cache entry per student
    queryFn: getStudent,
  });
  if (isPending) return <p>Loading student {id}...</p>;
  if (error) return <p>⛔ {error.message}</p>;
  return <p>👤 {data.name} — {data.track}</p>;
}

function Demo() {
  const [selected, setSelected] = useState(1);
  const [showList, setShowList] = useState(true);
  const queryClient = useQueryClient();

  return (
    <>
      <button onClick={() => setShowList((s) => !s)}>{showList ? "Unmount" : "Mount"} list</button>
      <button onClick={() => queryClient.invalidateQueries({ queryKey: ["students"] })}>Invalidate</button>
      {showList && <StudentList onSelect={setSelected} />}
      <StudentCount />
      <StudentDetails id={selected} />
      <button onClick={() => setSelected(99)}>Load missing student</button>
      {/* Try: unmount + mount within 10s -> no request (fresh). After 10s -> cached data shows
          instantly AND a background refetch runs. Select a student twice -> second time is instant. */}
    </>
  );
}

// ---------- setup: once at the root of the app ----------
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,  // the default; many apps set 60_000 here
      retry: 1,      // default is 3 — lowered so the error demo is quick
    },
  },
});

export function ReactQueryBasics() {
  return (
    <QueryClientProvider client={queryClient}>
      <Demo />
      <ReactQueryDevtools initialIsOpen={false} /> {/* flower button bottom-left: inspect the cache */}
    </QueryClientProvider>
  );
}


/* ============================================================
   GOTCHAS
   - fetch() doesn't reject on 404/500 -> if (!res.ok) throw new Error(...).
   - A value used in queryFn but missing from queryKey -> stale/wrong data
     shared between different inputs.
   - Creating the QueryClient INSIDE a component -> new empty cache on every
     render. Create it once, outside (or in useState(() => new QueryClient())).
   - "It refetches every time I focus the window" -> staleTime is 0 by design.
   - Copying query data into useState -> two sources of truth. Use data directly
     (or `select`).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What problem does React Query solve?
   A: Managing server state: caching, deduping, background refetching,
      loading/error states, retries, invalidation — which is painful with
      useEffect + useState or a global store.

   Q: What is a query key and what should it contain?
   A: The unique cache identifier of the data. It must contain every variable
      the queryFn depends on; a different key = a different cached query.

   Q: status vs fetchStatus?
   A: status says whether we have data (pending/error/success); fetchStatus
      says whether the queryFn is running (fetching/paused/idle). Data can be
      "success" while "fetching" in the background.

   Q: staleTime vs gcTime?
   A: staleTime: how long data is considered fresh (no refetch). gcTime: how
      long unused data stays in the cache before removal. Defaults 0 and 5 min.

   Q: When does React Query refetch automatically?
   A: For stale queries: on mount, window focus and reconnect; plus
      refetchInterval if set, and after invalidation.

   Q: How does it avoid duplicate requests?
   A: All observers of the same key share one query object and its in-flight
      promise.
   ============================================================ */
