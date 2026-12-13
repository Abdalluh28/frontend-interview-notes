// Run with: node 2_two.js        (Node 18+, no npm install needed)
// 22_HTTP_Networking 2 — HTTP caching: Cache-Control, ETag & 304, Last-Modified, CDNs, cache busting with hashed file names
// Docs: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching | https://web.dev/articles/http-cache
// The demo server serves a file with an ETag; the client shows the 200 -> 304 conversation.

const http = require("node:http");
const crypto = require("node:crypto");

/* ============================================================
   WHY CACHING
   The fastest request is the one you don't make. Caches exist at several levels:
   - the BROWSER cache (memory + disk), per user
   - SHARED caches: CDN (Cloudflare, Vercel Edge, CloudFront), proxies
   - app-level caches you've seen already: React Query (in memory, 21_React/14),
     service workers (offline)
   HTTP caching is controlled by RESPONSE HEADERS the server sends.
   ============================================================ */


/* ============================================================
   Cache-Control — the main header
   max-age=3600        fresh for 3600s: reuse WITHOUT asking the server
   s-maxage=600        the same, but only for shared caches (CDN)
   no-cache            you MAY store it, but REVALIDATE with the server before
                       every use (ETag -> 304). ⚠ doesn't mean "don't cache"!
   no-store            don't store it anywhere (banking data, personal pages)
   private             only the user's browser may store it (user-specific data)
   public              shared caches (CDN) may store it too
   immutable           it will never change during max-age -> don't even revalidate
   stale-while-revalidate=60   serve the stale copy instantly and refresh in the
                       background (the same idea React Query is built on)

   FRESH vs STALE: within max-age the cached copy is fresh and used directly.
   After that it's stale: the browser asks the server "has it changed?"
   (conditional request) instead of downloading it again.
   ============================================================ */


/* ============================================================
   VALIDATION: ETag / If-None-Match  (and Last-Modified / If-Modified-Since)
   1. First response: 200 + body + ETag: "abc123" (a fingerprint/version of the content)
   2. Next time (stale or no-cache): the browser sends If-None-Match: "abc123"
   3. Unchanged -> server answers 304 Not Modified with NO BODY; browser uses
      its copy. Changed -> 200 with the new body and a new ETag.
   Saves bandwidth (no body), but it's still a round trip.
   ============================================================ */


/* ============================================================
   THE STRATEGY EVERY VITE/NEXT APP USES
   index.html                -> Cache-Control: no-cache   (always revalidate:
                                so users get new deploys immediately)
   /assets/index-4f9a1c.js   -> Cache-Control: public, max-age=31536000, immutable
   /assets/logo-8d2e.svg        (cache for a year)
   The bundler puts a CONTENT HASH in each file name (24_Build_Tools/2).
   A new deploy = new file names = new URLs referenced by the new index.html,
   so the year-long cache is never a problem ("cache busting").
   API responses: usually no-store or private, no-cache; or short max-age for
   public data (product lists) behind a CDN.
   ============================================================ */


/* ============================================================
   CDN (Content Delivery Network)
   Servers all over the world that keep copies of your static files (and
   cacheable responses) close to users -> lower latency, less load on your
   server, DDoS protection. Vercel/Netlify deploy your frontend to a CDN
   automatically. Cache invalidation on deploy is handled by hashed names
   or by "purging" the CDN.
   ============================================================ */


// ---------------------------------------------------------------- demo server
let content = "body { color: teal; }";
const etagOf = (text) => `"${crypto.createHash("sha1").update(text).digest("hex").slice(0, 10)}"`;

const server = http.createServer((req, res) => {
  if (req.url === "/app.css") {
    const etag = etagOf(content);
    if (req.headers["if-none-match"] === etag) {
      res.writeHead(304, { ETag: etag, "Cache-Control": "no-cache" }); // not modified: no body
      return res.end();
    }
    res.writeHead(200, { "Content-Type": "text/css", ETag: etag, "Cache-Control": "no-cache" });
    return res.end(content);
  }
  if (req.url === "/assets/index-4f9a1c.js") {
    res.writeHead(200, {
      "Content-Type": "text/javascript",
      "Cache-Control": "public, max-age=31536000, immutable", // hashed name -> cache forever
    });
    return res.end("console.log('app')");
  }
  if (req.url === "/api/me") {
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "private, no-store" });
    return res.end(JSON.stringify({ name: "Abdo" }));
  }
  res.writeHead(404).end();
});

// a tiny "browser cache" so we can see what a browser does
const browserCache = new Map(); // url -> { etag, body }

async function get(base, path) {
  const cached = browserCache.get(path);
  const res = await fetch(base + path, {
    headers: cached?.etag ? { "If-None-Match": cached.etag } : {},
  });
  const body = res.status === 304 ? cached.body : await res.text();
  if (res.headers.get("etag")) browserCache.set(path, { etag: res.headers.get("etag"), body });
  console.log(
    `GET ${path.padEnd(24)} sent If-None-Match: ${cached?.etag ?? "-"}\n` +
      `    -> ${res.status} ${res.statusText} | Cache-Control: ${res.headers.get("cache-control")} | ETag: ${res.headers.get("etag") ?? "-"}\n` +
      `    body used: ${body}${res.status === 304 ? "   (from cache, nothing downloaded)" : ""}`
  );
}

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  console.log("--- ETag revalidation ---");
  await get(base, "/app.css");     // 200, full body
  await get(base, "/app.css");     // 304, no body
  content = "body { color: crimson; }"; // "deploy" a change
  await get(base, "/app.css");     // 200 again with the new ETag

  console.log("\n--- typical headers per resource type ---");
  await get(base, "/assets/index-4f9a1c.js");
  await get(base, "/api/me");
  server.close();
});


/* ============================================================
   HOW TO SEE IT IN THE BROWSER
   DevTools > Network: the Size column shows "(memory cache)" / "(disk cache)"
   for cache hits, and 304 rows for revalidations. "Disable cache" checkbox
   for testing. Response Headers show Cache-Control / ETag.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - no-cache ≠ no-store. no-cache = store but always revalidate.
   - Long max-age on index.html -> users stuck on the old version after a deploy.
   - Long max-age on files WITHOUT a hash in the name -> same problem.
   - public caching of user-specific API responses -> one user's data served
     to another by a CDN. Use private / no-store.
   - "Works after hard refresh only" -> a caching header problem.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: no-cache vs no-store?
   A: no-cache allows storing but requires revalidation before each use;
      no-store forbids storing at all.

   Q: How does ETag caching work?
   A: The server sends an ETag version tag; the browser later sends it in
      If-None-Match; if unchanged the server replies 304 with no body and
      the cached copy is used.

   Q: How do you cache JS/CSS for a year but still ship updates instantly?
   A: Content-hashed file names with max-age=31536000, immutable, and
      index.html with no-cache so it always points to the latest hashes.

   Q: What is a CDN?
   A: A network of edge servers that cache content near users to cut
      latency and server load.

   Q: What does stale-while-revalidate mean?
   A: Serve the stale cached response immediately while fetching a fresh
      one in the background for next time.
   ============================================================ */
