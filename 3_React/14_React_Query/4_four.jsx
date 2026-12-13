// Try it: paste into 0_playground/src/App.jsx and render <AdvancedQueryApp />
// 14_React_Query 4 — Infinite queries (page & cursor), Suspense, prefetching, router loaders, persistence, offline
// Docs: https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries | https://tanstack.com/query/latest/docs/framework/react/guides/suspense

import {
  QueryClient, QueryClientProvider, useInfiniteQuery, useSuspenseQuery, useQueryClient, QueryErrorResetBoundary,
} from "@tanstack/react-query";
import { Suspense, useEffect, useRef, useState } from "react";
import { ErrorBoundary } from "../10_Errors&Suspense&Portals/1_one.jsx"; // when pasting, copy the ErrorBoundary class too

/* ============================================================
   useInfiniteQuery — FEEDS, CHAT, "LOAD MORE", INFINITE SCROLL

       const { data, fetchNextPage, hasNextPage, isFetchingNextPage,
               fetchPreviousPage, hasPreviousPage } = useInfiniteQuery({
         queryKey: ["posts", filters],            // NO page in the key (unlike pagination)
         queryFn: ({ pageParam }) => getPosts(pageParam),
         initialPageParam: 1,                     // required
         getNextPageParam: (lastPage, allPages) => lastPage.nextPage,   // required; undefined = no more
         getPreviousPageParam: (firstPage) => firstPage.prevPage,       // optional (bi-directional)
         maxPages: 5,                             // optional: keep only N pages in memory
       });

   React Query tracks which page comes next: fetchNextPage() calls
   getNextPageParam(lastPage) and runs queryFn with that pageParam.

   data shape:
       { pages: [page1, page2, ...], pageParams: [1, 2, ...] }
   flatten for rendering:
       const posts = data?.pages.flatMap((p) => p.items) ?? [];

   maxPages: when the limit is reached, fetching next drops the FIRST page,
   fetching previous drops the LAST one.
   On refetch, all loaded pages are refetched in order (to stay consistent).
   ============================================================ */


/* ============================================================
   PAGE NUMBERS vs CURSORS

   Page/offset: page 2 = items 11–20. If a new post is inserted at the top
   while the user scrolls, everything shifts by one -> DUPLICATES (or
   skipped items) when loading page 2.

   Cursor: "give me 10 items AFTER id X". Stable even when new items are
   added. The API returns nextCursor; pageParam is whatever the API needs,
   not necessarily a number:
       initialPageParam: null,
       getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
   Most real feeds (Twitter/X, Facebook, chat) use cursors.
   ============================================================ */

// ---------- fake cursor API ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const POSTS = Array.from({ length: 42 }, (_, i) => ({ id: 42 - i, text: `Post #${42 - i}` })); // newest first

async function getPosts({ cursor, limit = 8 }) {
  console.log("🌐 posts after", cursor);
  await sleep(700);
  const start = cursor ? POSTS.findIndex((p) => p.id === cursor) + 1 : 0;
  const items = POSTS.slice(start, start + limit);
  const last = items.at(-1);
  return { items, nextCursor: start + limit < POSTS.length ? last.id : null };
}

function Feed() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isPending } = useInfiniteQuery({
    queryKey: ["posts"],
    queryFn: ({ pageParam }) => getPosts({ cursor: pageParam }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  // infinite scroll: load more when the sentinel at the bottom becomes visible
  const sentinelRef = useRef(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) fetchNextPage();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isPending) return <p>Loading feed...</p>;
  const posts = data.pages.flatMap((page) => page.items);

  return (
    <div style={{ height: 180, overflow: "auto", border: "1px solid #ccc" }}>
      {posts.map((p) => <p key={p.id} style={{ margin: 4 }}>{p.text}</p>)}
      <div ref={sentinelRef} style={{ padding: 4 }}>
        {isFetchingNextPage ? "Loading more..." : hasNextPage ? "Scroll for more" : "No more posts 🎉"}
      </div>
    </div>
  );
}


/* ============================================================
   SUSPENSE MODE — useSuspenseQuery

   useSuspenseQuery({ queryKey, queryFn }) -> returns { data, ... } where
   `data` is ALWAYS defined (no isPending branch, no `enabled` option).
   - while loading, the component SUSPENDS -> closest <Suspense> fallback
   - on error, it THROWS -> closest error boundary
   (10_Errors&Suspense&Portals/2: Suspense is React's component;
    React Query just supports it.)

   QueryErrorResetBoundary + the boundary's reset -> "Try again" re-runs the
   failed query.

   Tips:
   - several useSuspenseQuery in ONE component run in SERIES (waterfall):
     the first suspends before the second starts. Put them in sibling
     components, use useSuspenseQueries, or prefetch.
   - one Suspense around everything = one slow request blocks the whole UI.
   ============================================================ */

let profileShouldFail = true;
async function getProfile() {
  await sleep(900);
  if (profileShouldFail) {
    profileShouldFail = false; // fail once, succeed on retry
    throw new Error("Profile service is down");
  }
  return { name: "Abdo", role: "Frontend developer" };
}

function Profile() {
  const { data } = useSuspenseQuery({ queryKey: ["profile"], queryFn: getProfile, retry: false });
  return <p>👤 {data.name} — {data.role}</p>; // data is never undefined here
}

function SuspenseSection() {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          fallback={({ error, reset: resetBoundary }) => (
            <p>
              ⛔ {error.message}{" "}
              <button onClick={() => { reset(); resetBoundary(); }}>Try again</button>
            </p>
          )}
        >
          <Suspense fallback={<p>Loading profile (Suspense)...</p>}>
            <Profile />
          </Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}


/* ============================================================
   PREFETCHING
   queryClient.prefetchQuery(options) — like useQuery but without a
   component: fetches only if the data is missing or stale, never throws.
   Use it before the user needs the data:
   - on hover/focus of a link (onMouseEnter)
   - the next page in pagination (2_two.jsx)
   - in a router LOADER (render-as-you-fetch, 11_Routing/2):
       loader: async ({ params }) => {
         await queryClient.ensureQueryData(productQuery(params.id)); // returns cached or fetches
         return null;
       }
     and the component still uses useQuery/useSuspenseQuery(productQuery(id))
     -> the router starts loading early, React Query keeps caching/refetching.
   Infinite: prefetchInfiniteQuery.
   ============================================================ */

function PrefetchLink() {
  const queryClient = useQueryClient();
  const [show, setShow] = useState(false);

  function prefetch() {
    queryClient.prefetchQuery({ queryKey: ["stats"], queryFn: getStats, staleTime: 30_000 });
  }

  return (
    <div>
      <button onMouseEnter={prefetch} onClick={() => setShow(true)}>Hover me, then click: Stats</button>
      {show && (
        <Suspense fallback={<p>Loading stats...</p>}>
          <Stats />
        </Suspense>
      )}
    </div>
  );
}
async function getStats() {
  console.log("🌐 stats (started on hover)");
  await sleep(1200);
  return { orders: 128, revenue: 45200 };
}
function Stats() {
  const { data } = useSuspenseQuery({ queryKey: ["stats"], queryFn: getStats, staleTime: 30_000 });
  return <p>📊 {data.orders} orders — {data.revenue} EGP</p>;
}


/* ============================================================
   PERSISTENCE & OFFLINE
   - The cache lives in memory: a page refresh empties it.
   - Persisters save it to localStorage / IndexedDB and restore it on load:
     @tanstack/react-query-persist-client + a persister
     (createSyncStoragePersister / createAsyncStoragePersister).
     The user sees the last data instantly; stale data still refetches.
     Useful for mobile apps, slow networks, offline-first apps (an
     offline-first desktop ERP, for example). Set gcTime >= the persist maxAge.
   - Offline: React Query knows if the browser is online. Queries that need
     to fetch while offline are PAUSED (fetchStatus "paused") and resume on
     reconnect; cached data is still shown. networkMode ("online" |
     "always" | "offlineFirst") changes this behavior.
   - Paused mutations can also be persisted and resumed later.
   ============================================================ */


function Demo() {
  return (
    <>
      <h4>Infinite feed (cursor)</h4>
      <Feed />
      <h4>Suspense + error reset</h4>
      <SuspenseSection />
      <h4>Prefetch on hover</h4>
      <PrefetchLink />
    </>
  );
}

const queryClient = new QueryClient();

export function AdvancedQueryApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <Demo />
    </QueryClientProvider>
  );
}


/* ============================================================
   GOTCHAS
   - Putting the page number in an infinite query's key -> every page becomes
     a separate query; the key is for filters only.
   - getNextPageParam must return undefined (not null) when there's no more
     data for hasNextPage to be false.
   - Rendering data.pages directly instead of flattening -> nested arrays.
   - Multiple useSuspenseQuery calls in one component = request waterfall.
   - Prefetching without a staleTime: the data may be considered stale by
     the time the component mounts and be refetched again.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: How does useInfiniteQuery work?
   A: It stores pages in data.pages; initialPageParam starts it,
      getNextPageParam(lastPage) computes the next pageParam (undefined = end),
      and fetchNextPage() fetches and appends the next page.

   Q: Offset vs cursor pagination for feeds?
   A: Offsets shift when items are added, causing duplicates/skips. Cursors
      ("items after id X") stay stable, so feeds use cursors.

   Q: What changes with useSuspenseQuery?
   A: data is always defined; loading is handled by <Suspense> and errors by
      an error boundary. Watch out for waterfalls with several in one component.

   Q: When and how do you prefetch?
   A: When you can predict the next need (hover, next page, route loader):
      queryClient.prefetchQuery / ensureQueryData with the same query options.

   Q: How does React Query behave offline?
   A: Fetches pause and resume on reconnect, cached data is still shown; with
      a persister the cache survives reloads.
   ============================================================ */
