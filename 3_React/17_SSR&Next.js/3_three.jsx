// 17_SSR&Next.js 3 — Next.js App Router: file conventions, layouts, navigation, data fetching, caching (Cache Components), proxy
// Docs: https://nextjs.org/docs/app | https://nextjs.org/docs/app/getting-started/cache-components | https://nextjs.org/docs/app/api-reference/file-conventions/proxy
// (written for Next.js 16.x, Dec 2026 — Next changes fast: check the docs version you're on)
// Try it: npx create-next-app@latest my-app   (outside this folder)

/* ============================================================
   NEXT.JS IN ONE PARAGRAPH

   A React framework: file-based routing, SSR/SSG/streaming, React Server
   Components, Server Functions, image/font optimization, caching, and
   deployment targets (Vercel, Node server, Docker, static export).
   Two routers:
   - App Router (app/) — the current one: RSC, layouts, streaming. Use this.
   - Pages Router (pages/) — the older one: getServerSideProps /
     getStaticProps (Jonas' 22-nextjs-pages-router). Still in many codebases.
   Next 16: Turbopack is the default bundler; middleware.js was renamed to
   proxy.js; "Cache Components" is the recommended caching model (since 16.4).
   ============================================================ */


/* ============================================================
   FILE CONVENTIONS (App Router)

   app/
   ├── layout.jsx            root layout: <html><body>, wraps EVERY page (required)
   ├── page.jsx              "/"
   ├── loading.jsx           Suspense fallback for this segment (streaming)
   ├── error.jsx             error boundary for this segment ("use client")
   ├── not-found.jsx         404 UI (notFound() from next/navigation)
   ├── (marketing)/          route GROUP: organizes folders, not in the URL
   │   └── about/page.jsx    "/about"
   ├── products/
   │   ├── layout.jsx        nested layout (sidebar for all /products/*)
   │   ├── page.jsx          "/products"
   │   └── [id]/
   │       └── page.jsx      "/products/42" -> params.id
   ├── blog/[...slug]/       catch-all: "/blog/a/b/c"
   └── api/orders/route.js   Route Handler: GET/POST functions (a REST endpoint)
   proxy.js (project root)    runs before requests: redirects, rewrites, auth checks

   - only page.jsx / route.js make a URL public; other files in a folder are
     private (you can colocate components next to the page)
   - layouts DON'T re-render on navigation between their child pages and keep
     their state (a sidebar's open/closed state survives)
   ============================================================ */


/* ============================================================
   PAGES, PARAMS, METADATA

       // app/products/[id]/page.jsx
       import { notFound } from "next/navigation";

       export async function generateMetadata({ params }) {        // <title>, OG tags for SEO
         const { id } = await params;
         const product = await getProduct(id);
         return { title: product?.name ?? "Product" };
       }

       export default async function ProductPage({ params, searchParams }) {
         const { id } = await params;          // params & searchParams are Promises in Next 15+
         const product = await getProduct(id);
         if (!product) notFound();             // -> not-found.jsx
         return <ProductDetails product={product} />;
       }

       // pre-render known ids at build time (SSG)
       export async function generateStaticParams() {
         const products = await getProducts();
         return products.map((p) => ({ id: String(p.id) }));
       }
   ============================================================ */


/* ============================================================
   NAVIGATION
   - <Link href="/products/42"> from next/link: client-side navigation +
     automatic prefetching of visible links
   - useRouter() (push, replace, back, refresh), usePathname(),
     useSearchParams() from next/navigation — CLIENT components only
   - redirect("/login") from next/navigation — in Server Components,
     Server Functions, Route Handlers
   - search params as state (11_Routing/2) works the same way: update the URL
     with router.replace(`?${params}`), read searchParams in the page
   ============================================================ */


/* ============================================================
   DATA FETCHING & CACHING — CACHE COMPONENTS (Next 16)

   Enable in next.config.js:   { cacheComponents: true }

   Default: data access is DYNAMIC — it runs at request time, nothing is
   cached by surprise. You opt INTO caching with the "use cache" directive
   on a function, a component or a whole page/layout:

       import { cacheLife, cacheTag } from "next/cache";

       export async function getProducts() {
         "use cache";
         cacheLife("hours");          // built-in profiles: seconds, minutes, hours, days, weeks, max
         cacheTag("products");        // a label to invalidate later
         return db.product.findMany();
       }

   - cached results can be PRE-RENDERED into the static shell of the page
     (served instantly from the CDN)
   - truly dynamic parts (cookies(), headers(), per-user data, searchParams)
     must be inside a <Suspense> boundary -> they STREAM in at request time
   This is "Partial Prerendering": one page = static shell + dynamic holes.

       export default function Page() {
         return (
           <>
             <ProductGrid />                       {/* "use cache" -> static shell *\/}
             <Suspense fallback={<CartSkeleton />}>
               <UserCart />                         {/* reads cookies() -> dynamic *\/}
             </Suspense>
           </>
         );
       }

   INVALIDATION after a mutation (in Server Functions):
   - updateTag("products")          expire now + the user sees their own
                                    change immediately (read-your-writes)
   - revalidateTag("products", "max")   stale-while-revalidate: next visitors
                                    get fresh data in the background
                                    (Next 16 requires the 2nd "profile" argument)
   - revalidatePath("/products")    invalidate a whole route
   - refresh()                      re-render the current route for the client

   Older model you'll still see (Next 13–15 without cacheComponents):
   fetch(url, { cache: "force-cache" | "no-store", next: { revalidate: 60, tags: [...] } }),
   export const dynamic = "force-dynamic", export const revalidate = 60.
   ============================================================ */


/* ============================================================
   PROXY (formerly middleware)

       // proxy.js at the project root
       import { NextResponse } from "next/server";
       export function proxy(request) {
         const token = request.cookies.get("session")?.value;
         if (!token && request.nextUrl.pathname.startsWith("/dashboard")) {
           return NextResponse.redirect(new URL("/login", request.url));
         }
       }
       export const config = { matcher: ["/dashboard/:path*"] };

   Runs before the route: good for quick redirects, rewrites, locale
   detection, cheap auth gates. Do the REAL auth/permission checks where the
   data is read or changed (pages, Server Functions, the API).
   ============================================================ */


/* ============================================================
   NEXT.JS vs VITE SPA — WHEN
   Vite + React Router + React Query: apps behind a login, dashboards, ERPs,
     Electron/desktop apps, when you already have a separate backend
     (Spring Boot) and SEO doesn't matter. Simple hosting.
   Next.js: public sites that need SEO and fast first load (e-commerce
     storefronts, marketing, content), full-stack apps where the frontend
     team also owns server code.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - Hooks (useState, useRouter...) in a Server Component -> add "use client"
     to that leaf component, not to the page.
   - Forgetting to await params / searchParams / cookies() (they're async).
   - Reading cookies()/headers() outside <Suspense> with cacheComponents ->
     build error telling you to add a boundary or "use cache".
   - Treating proxy.js as the only auth check.
   - Old tutorials: getServerSideProps (pages router), middleware.js,
     fetch caching defaults — check which Next version a tutorial targets.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: How does routing work in the Next.js App Router?
   A: Folders in app/ are URL segments; page.jsx makes a route public;
      layout.jsx wraps child routes and persists between navigations;
      loading.jsx / error.jsx / not-found.jsx handle states; [id] is dynamic.

   Q: How do you fetch data in the App Router?
   A: In async Server Components directly (DB or fetch). Cache with
      "use cache" + cacheLife/cacheTag; dynamic per-request parts go inside
      <Suspense> and stream in.

   Q: How do you refresh cached data after a mutation?
   A: In a Server Function: updateTag (immediate, read-your-writes),
      revalidateTag(tag, profile) (background), or revalidatePath.

   Q: What is Partial Prerendering?
   A: A page served as a static, cached shell with dynamic parts streamed into
      Suspense holes at request time.

   Q: When would you pick a Vite SPA over Next.js?
   A: Authenticated, highly interactive apps without SEO needs, desktop apps,
      or when a separate backend already exists.
   ============================================================ */

export {};
