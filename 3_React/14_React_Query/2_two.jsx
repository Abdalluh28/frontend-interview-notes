// Try it: paste into 0_playground/src/App.jsx and render <QueryOptionsApp />
// 14_React_Query 2 — Query options (enabled, select, placeholderData, initialData, retry), pagination,
//                    useQueries, queryOptions() & organizing queries in a real project
// Docs: https://tanstack.com/query/latest/docs/framework/react/reference/useQuery | https://tanstack.com/query/latest/docs/framework/react/guides/query-options

import { QueryClient, QueryClientProvider, useQuery, useQueries, useQueryClient, keepPreviousData, queryOptions } from "@tanstack/react-query";
import { useEffect, useState } from "react";

/* ============================================================
   QUERY OPTIONS (besides queryKey & queryFn)

   enabled: boolean — a GATE. false = don't run the query (yet).
     - dependent queries: enabled: !!userId (wait until we have the id)
     - fetch on demand: enabled: search.length >= 2
     A disabled query with no data stays status "pending", fetchStatus "idle".

   select: (data) => transformed
     - transform/filter the data for THIS component; the CACHE keeps the
       original. Components re-render only if the selected result changes.

   placeholderData: shown while the real data loads, NOT saved in the cache
     - placeholderData: keepPreviousData -> while page 2 loads, keep showing
       page 1 instead of a spinner (isPlaceholderData = true). Great for
       pagination, filters, search.
   initialData: real data you already have (e.g. from a list) -> IS saved in
     the cache as if it came from the server (respects staleTime).

   staleTime / gcTime (1_one.jsx), retry (number | boolean | fn),
   retryDelay, refetchOnMount / OnWindowFocus / OnReconnect, refetchInterval,
   throwOnError (send errors to an error boundary).
   ============================================================ */

// ---------- fake API ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ALL_PRODUCTS = Array.from({ length: 23 }, (_, i) => ({
  id: i + 1,
  name: `Product ${i + 1}`,
  price: 10 + ((i * 7) % 90),
  categoryId: (i % 3) + 1,
}));
const CATEGORIES = { 1: "Fruit", 2: "Vegetables", 3: "Dairy" };
const PAGE_SIZE = 5;

async function fetchProducts({ page, sort }) {
  console.log("🌐 products", { page, sort });
  await sleep(700);
  const sorted = [...ALL_PRODUCTS].sort((a, b) => (sort === "price" ? a.price - b.price : a.id - b.id));
  return {
    items: sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    totalPages: Math.ceil(ALL_PRODUCTS.length / PAGE_SIZE),
  };
}
async function fetchProduct(id) {
  console.log("🌐 product", id);
  await sleep(500);
  return ALL_PRODUCTS.find((p) => p.id === id);
}
async function fetchCategory(id) {
  console.log("🌐 category", id);
  await sleep(500);
  return { id, name: CATEGORIES[id] };
}


/* ============================================================
   queryOptions() + ONE PLACE FOR KEYS & FETCHERS

   In real projects don't repeat { queryKey, queryFn } in every component.
   Group them per feature (features/products/queries.js):
   - a KEY FACTORY: all keys for a feature in one object -> no typos,
     easy invalidation
   - queryOptions(): define once, reuse in useQuery, prefetchQuery,
     getQueryData, router loaders — and in TS it carries the data type.
   - thin custom hooks: useProducts(params) for components
   ============================================================ */

export const productKeys = {
  all: ["products"],
  lists: () => [...productKeys.all, "list"],
  list: (params) => [...productKeys.lists(), params],
  detail: (id) => [...productKeys.all, "detail", id],
};

export const productsQuery = (params) =>
  queryOptions({
    queryKey: productKeys.list(params),
    queryFn: () => fetchProducts(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const productQuery = (id) =>
  queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: () => fetchProduct(id),
    enabled: !!id,
  });

export function useProducts(params) {
  return useQuery(productsQuery(params));
}


/* ============================================================
   PAGINATION WITH keepPreviousData + PREFETCHING THE NEXT PAGE

   - page is part of the key -> each page is cached separately
   - keepPreviousData -> no spinner flash between pages
   - prefetchQuery(next page) -> clicking "Next" is instant
   - (keep page/sort in the URL with useSearchParams in a real app — 11_Routing/2)
   ============================================================ */

function ProductsTable({ onSelect }) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("id");
  const queryClient = useQueryClient();

  const { data, isPending, isFetching, isPlaceholderData } = useProducts({ page, sort });

  useEffect(() => {
    if (data && page < data.totalPages) {
      queryClient.prefetchQuery(productsQuery({ page: page + 1, sort })); // fetch only if not cached/fresh
    }
  }, [data, page, sort, queryClient]);

  if (isPending) return <p>Loading products...</p>;

  return (
    <div style={{ opacity: isPlaceholderData ? 0.5 : 1 }}>
      <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
        <option value="id">Sort by id</option>
        <option value="price">Sort by price</option>
      </select>
      {isFetching && " 🔄"}
      <ul>
        {data.items.map((p) => (
          <li key={p.id}>
            <button onClick={() => onSelect(p.id)}>{p.name}</button> — {p.price} EGP
          </li>
        ))}
      </ul>
      <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
      <span> page {page} / {data.totalPages} </span>
      <button disabled={isPlaceholderData || page === data.totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
    </div>
  );
}


/* ============================================================
   DEPENDENT QUERIES (enabled) + select + initialData
   ============================================================ */

function ProductDetails({ id }) {
  const queryClient = useQueryClient();

  const { data: product, isPending } = useQuery({
    ...productQuery(id),
    // initialData from any cached list page that contains this product -> shows instantly
    initialData: () =>
      queryClient
        .getQueriesData({ queryKey: productKeys.lists() })
        .flatMap(([, page]) => page?.items ?? [])
        .find((p) => p.id === id),
  });

  const { data: categoryName } = useQuery({
    queryKey: ["categories", product?.categoryId],
    queryFn: () => fetchCategory(product.categoryId),
    enabled: !!product?.categoryId,       // waits for the product (dependent query)
    select: (category) => category.name,  // component gets only the name; cache keeps the object
  });

  if (!id) return <p>Select a product</p>;
  if (isPending) return <p>Loading product...</p>;
  return <p>📦 {product.name} — {product.price} EGP — {categoryName ?? "…"}</p>;
}


/* ============================================================
   useQueries — A DYNAMIC NUMBER OF QUERIES IN PARALLEL

   You can't call useQuery in a loop (rules of hooks). useQueries takes an
   array of query options; `combine` merges the results.
   ============================================================ */

function CompareProducts({ ids }) {
  const { data, pending } = useQueries({
    queries: ids.map((id) => productQuery(id)),
    combine: (results) => ({
      data: results.map((r) => r.data).filter(Boolean),
      pending: results.some((r) => r.isPending),
    }),
  });

  if (pending) return <p>Loading comparison...</p>;
  return <p>⚖ {data.map((p) => `${p.name}: ${p.price}`).join(" | ")}</p>;
}

function Demo() {
  const [selected, setSelected] = useState(null);
  return (
    <>
      <ProductsTable onSelect={setSelected} />
      <ProductDetails id={selected} />
      <CompareProducts ids={[1, 2, 3]} />
    </>
  );
}

const queryClient = new QueryClient();

export function QueryOptionsApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <Demo />
    </QueryClientProvider>
  );
}


/* ============================================================
   GOTCHAS
   - enabled: false + refetch() is the "lazy query" pattern, but usually a
     condition in `enabled` is cleaner.
   - placeholderData is NOT cached; initialData IS cached (and counts as fresh
     for staleTime unless you set initialDataUpdatedAt).
   - select runs on every render unless it's a stable function (define it
     outside or useCallback) — matters only for heavy transforms.
   - Forgetting to reset the page when filters change -> empty page.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: How do you make a query wait for another one?
   A: enabled: !!value — the query doesn't run until the value exists
      (dependent queries).

   Q: What does select do?
   A: Transforms the data for the component without changing the cached
      data; the component re-renders only when the selected result changes.

   Q: placeholderData vs initialData?
   A: placeholderData is temporary display data, not cached (keepPreviousData
      for pagination). initialData is real data written into the cache.

   Q: How do you make pagination smooth?
   A: Include the page in the key, use placeholderData: keepPreviousData, and
      prefetch the next page with queryClient.prefetchQuery.

   Q: How do you organize queries in a big app?
   A: Query key factories and queryOptions() per feature, wrapped in small
      custom hooks; reuse the same options for prefetching and loaders.
   ============================================================ */
