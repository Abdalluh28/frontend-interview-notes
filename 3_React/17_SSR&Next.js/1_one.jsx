// 17_SSR&Next.js 1 — Rendering strategies: CSR, SSR, SSG, ISR, streaming, hydration
// Docs: https://nextjs.org/docs/app/getting-started/server-and-client-components | https://react.dev/reference/react-dom/client/hydrateRoot
// (concepts — runnable code for this topic: 17_React_Jonas/20-manual-ssr, 21-the-wild-oasis-website, 22-nextjs-pages-router)
// (merged with 17_React_Jonas/20-manual-ssr/starter/notes.js)

/* ============================================================
   CLIENT-SIDE RENDERING (CSR) — what a Vite SPA does

   1. server sends an almost EMPTY index.html (<div id="root"></div>) + a JS bundle
   2. browser downloads & runs the JS
   3. React renders the UI in the browser
   4. components mount -> THEN data fetching starts -> render again with data

   + very interactive after load (all code already in the browser)
   + simple hosting (static files on a CDN), no server needed
   - slower first load: big bundle must download + run before anything shows,
     and data is fetched only after that (waterfall)
   - SEO can suffer: crawlers may see an empty page before JS runs
   Good for: dashboards, admin panels, apps behind a login (an ERP!), internal tools.
   ============================================================ */


/* ============================================================
   SERVER-SIDE RENDERING (SSR)

   1. the server runs React, fetches the data, renders components to HTML
   2. the browser receives FULL HTML -> the user sees content immediately
   3. the JS bundle downloads, then React HYDRATES the HTML (makes it interactive)

   + fast first paint (content in the first response), great for SEO and
     link previews (social cards)
   + data fetched on the server, close to the database (no client waterfall)
   + less JS can be sent (with Server Components, 2_two.jsx)
   - needs a server (or serverless/edge functions)
   - more complex: code runs in two environments (no window/localStorage on
     the server), caching decisions matter
   Good for: content-driven sites, e-commerce, marketing pages, blogs, news.

   TWO FLAVORS
   - STATIC (SSG): HTML generated at BUILD time -> served from a CDN, fastest.
     Data changes need a rebuild... or:
   - ISR / revalidation: static, but regenerated in the background after a
     time or on demand (when the data changes)
   - DYNAMIC: HTML generated on EACH request (user-specific pages, cookies,
     search params, real-time data)
   Modern Next.js mixes them per component (Cache Components, 3_three.jsx).
   ============================================================ */


/* ============================================================
   HYDRATION

   Server-rendered HTML is "dry": it looks right but has no event listeners,
   no state. Hydration = React runs the components in the browser again,
   matches them against the existing HTML, and ATTACHES event listeners and
   state instead of re-creating the DOM.
   ("watering the dry HTML with JavaScript")

       // manual SSR (Jonas' 20-manual-ssr):
       // server: const html = renderToString(<App />);  -> send in the page
       // client: hydrateRoot(document.getElementById("root"), <App />);

   HYDRATION MISMATCH: the HTML React renders in the browser must match the
   server's. Causes:
   - Date.now(), Math.random(), new Date().toLocaleString() during render
   - reading window/localStorage during render (doesn't exist on the server)
   - invalid HTML nesting (<p><div/></p>, <a> inside <a>)
   - browser extensions changing the DOM
   Fixes: render browser-only stuff after mount (useEffect) or on the client
   only; suppressHydrationWarning for unavoidable cases (timestamps).

   The "uncanny valley": the page is visible but not clickable yet, until
   its JS loads and hydrates. Less JS = shorter valley.
   ============================================================ */


/* ============================================================
   STREAMING SSR WITH SUSPENSE

   Classic SSR is all-or-nothing: the slowest query blocks the whole page.
   With React 18+ streaming (renderToPipeableStream / renderToReadableStream):
   - the server sends the shell (layout, header) immediately
   - parts wrapped in <Suspense> show their fallback
   - when their data is ready, the server streams the HTML for them in the
     same response, and they hydrate independently (selective hydration:
     React hydrates what the user interacts with first)
   In Next.js: loading.js files and <Suspense> boundaries do this for you.
   ============================================================ */


/* ============================================================
   CHOOSING
   - behind a login, very interactive, SEO irrelevant      -> CSR (Vite SPA)
   - public, SEO, fast first load, content-heavy           -> SSR/SSG framework
   - most real products mix them: marketing site + app      -> a framework that
     can do both per route (Next.js, React Router framework mode)
   ============================================================ */


/* ============================================================
   GOTCHAS
   - window / document / localStorage at module top level or during render
     -> crashes on the server. Use them in effects or event handlers.
   - Formatting dates/numbers with the user's locale/timezone during SSR ->
     mismatch (server timezone ≠ user timezone).
   - Huge client bundles cancel most SSR benefits (slow hydration).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: CSR vs SSR?
   A: CSR renders in the browser after downloading JS (simple hosting, great
      interactivity, slower first load, weaker SEO). SSR renders HTML on the
      server (fast first content, SEO-friendly, needs a server, more complex).

   Q: SSG vs dynamic SSR?
   A: SSG renders at build time (served from CDN, fastest, data can be stale
      until revalidated); dynamic SSR renders per request (fresh, user-specific).

   Q: What is hydration?
   A: React attaching event listeners and state to server-rendered HTML in
      the browser, reusing the existing DOM instead of recreating it.

   Q: What causes hydration mismatches?
   A: Different output on server and client: random values, dates/timezones,
      browser-only APIs during render, invalid HTML nesting, extensions.

   Q: What does streaming SSR add?
   A: The server sends the page shell immediately and streams Suspense-wrapped
      parts as their data becomes ready, so slow data doesn't block the page.
   ============================================================ */

export {};
