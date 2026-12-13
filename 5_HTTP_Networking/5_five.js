// Run with: node 5_five.js        (Node 18+, no npm install needed)
// 22_HTTP_Networking 5 — From URL to response: DNS, TCP, TLS/HTTPS; HTTP/1.1 vs HTTP/2 vs HTTP/3; REST vs GraphQL vs others
// Docs: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Evolution_of_HTTP | https://graphql.org/learn/
// The demo does a DNS lookup and compares REST vs GraphQL-style requests (over-fetching / under-fetching) on a local server.

const http = require("node:http");
const dns = require("node:dns/promises");

/* ============================================================
   WHAT HAPPENS WHEN YOU TYPE https://shop.com/products AND PRESS ENTER
   (the classic interview question — the network half; the rendering half
    is in 15_CSS/6_Browser/1)
   1. URL parsing: scheme https, host shop.com, path /products
   2. CACHES first: browser cache / service worker may answer immediately (2_two.js)
   3. DNS: turn shop.com into an IP address. Browser cache -> OS cache ->
      the resolver (ISP / 1.1.1.1 / 8.8.8.8) -> root -> .com servers ->
      shop.com's name servers. Answer cached for its TTL.
   4. TCP connection to IP:443 (3-way handshake: SYN, SYN-ACK, ACK)
   5. TLS handshake: agree on encryption, the server proves its identity with
      a CERTIFICATE signed by a trusted authority -> HTTPS (encrypted, can't
      be read or changed on the way, and you're talking to the real shop.com)
   6. HTTP request: GET /products + headers (cookies, Accept...)
   7. Server (often first a CDN / load balancer) processes it -> response
      (status, headers, HTML)
   8. Browser parses HTML -> requests CSS/JS/images (reusing the connection)
      -> DOM/CSSOM -> layout -> paint -> composite (15_CSS/6_Browser/1)
   Each step costs time: that's why CDNs (close servers), connection reuse,
   preconnect hints and caching matter.
   ============================================================ */


/* ============================================================
   HTTP VERSIONS
   HTTP/1.1 (1997): text, KEEP-ALIVE (reuse a connection), but ONE request
     at a time per connection -> a slow response blocks the ones behind it
     (head-of-line blocking). Browsers open ~6 connections per domain.
     Old hacks: bundle everything into one file, sprites, domain sharding.
   HTTP/2 (2015): BINARY frames + MULTIPLEXING (many requests in parallel on
     ONE connection), header compression (HPACK), prioritization.
     -> many small files are fine again (code splitting, 24_Build_Tools/2).
     Still TCP: one lost packet stalls all streams (TCP head-of-line blocking).
   HTTP/3 (2022): runs on QUIC over UDP instead of TCP. Streams are
     independent (a lost packet only stalls its stream), faster connection
     setup (TLS 1.3 built in), survives network changes (Wi-Fi -> 4G).
   You don't choose in code: the server/CDN negotiates it. DevTools > Network
   > right-click columns > Protocol shows h2 / h3.
   ============================================================ */


/* ============================================================
   API STYLES
   REST: resources + HTTP methods (1_one.js). Simple, cacheable (GET + HTTP
     caching), universal. Problems: OVER-FETCHING (the endpoint returns more
     fields than the screen needs) and UNDER-FETCHING (a screen needs several
     endpoints -> several round trips / waterfalls).
   GraphQL: ONE endpoint (POST /graphql); the CLIENT asks for exactly the
     fields and nested data it needs in a query:
       query { user(id: 1) { name orders { item status } } }
     + no over/under-fetching, a typed schema, great for many different
       clients (web, mobile) and complex nested data
     - HTTP caching is harder (all POSTs to one URL -> clients like Apollo /
       urql cache by entity), N+1 queries on the server, more setup,
       query cost limits needed
   tRPC: end-to-end TypeScript types between a TS backend and frontend
     (no schema file) — monorepo full-stack TS apps.
   gRPC: binary (Protocol Buffers) over HTTP/2, very fast — mostly
     service-to-service; browsers need gRPC-Web.
   Backend-for-frontend (BFF) / Next.js server: the frontend's own server
     combines several services into exactly what a page needs.
   Most jobs: REST + React Query. Know GraphQL's trade-offs for interviews.
   ============================================================ */


// ---------------------------------------------------------------- demo server: REST and a GraphQL-style endpoint
const users = { 1: { id: 1, name: "Abdo", email: "abdo@example.com", phone: "0100000000", address: "Cairo", createdAt: "2024-01-01", avatarUrl: "/a.png" } };
const orders = { 1: [{ id: 10, item: "Mango", status: "delivered", total: 120 }, { id: 11, item: "Kiwi", status: "pending", total: 90 }] };

// pick only requested fields: { name: true, orders: { item: true, status: true } }
function select(data, fields) {
  if (Array.isArray(data)) return data.map((d) => select(d, fields));
  return Object.fromEntries(Object.entries(fields).map(([k, sub]) => [k, sub === true ? data[k] : select(data[k], sub)]));
}

let requestCount = 0;
const server = http.createServer(async (req, res) => {
  requestCount++;
  const send = (data) => { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(data)); };
  if (req.url === "/api/users/1") return send(users[1]);
  if (req.url === "/api/users/1/orders") return send(orders[1]);
  if (req.url === "/graphql" && req.method === "POST") {
    // (a real GraphQL server parses the query language; here the "query" is JSON field selection to keep it tiny)
    const body = await new Promise((r) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => r(JSON.parse(d))); });
    const resolved = { ...users[1], orders: orders[1] };          // resolvers: user + its orders
    return send({ data: { user: select(resolved, body.user) } });
  }
  res.writeHead(404).end();
});

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;

  console.log("--- DNS lookup ---");
  for (const host of ["localhost", "example.com"]) {
    try {
      const { address, family } = await dns.lookup(host);
      console.log(`${host} -> ${address} (IPv${family})`);
    } catch (err) {
      console.log(`${host} -> lookup failed here (${err.code}); try it on your machine`);
    }
  }

  console.log("\n--- REST: the profile screen needs the name + order items/status ---");
  requestCount = 0;
  const user = await (await fetch(base + "/api/users/1")).json();
  const userOrders = await (await fetch(base + "/api/users/1/orders")).json(); // second round trip (under-fetching)
  const restBytes = JSON.stringify(user).length + JSON.stringify(userOrders).length;
  console.log(`requests: ${requestCount}, bytes: ${restBytes}`);
  console.log("received unused fields (over-fetching):", Object.keys(user).filter((k) => k !== "name").join(", "));

  console.log("\n--- GraphQL style: ask for exactly what the screen needs, in one request ---");
  requestCount = 0;
  const gqlRes = await fetch(base + "/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // real GraphQL: query { user(id: 1) { name orders { item status } } }
    body: JSON.stringify({ user: { name: true, orders: { item: true, status: true } } }),
  });
  const gql = await gqlRes.json();
  console.log(`requests: ${requestCount}, bytes: ${JSON.stringify(gql).length}`);
  console.log(JSON.stringify(gql));
  server.close();
});


/* ============================================================
   GOTCHAS
   - "Slow site" is often network, not React: DNS, no CDN, too many
     sequential requests (waterfalls), no caching. Check the Network tab's
     waterfall/timing first.
   - Mixed content: an HTTPS page can't load HTTP resources.
   - HTTP/2 makes heavy bundling less necessary, but huge numbers of tiny
     files still cost; bundlers split sensibly.
   - GraphQL isn't automatically faster: a careless query can ask for
     everything and overload the server.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What happens when you type a URL and press Enter?
   A: Cache check, DNS resolves the IP, TCP + TLS handshakes, the HTTP
      request goes (often via a CDN/load balancer) to the server, the
      response HTML is parsed and its resources fetched, then the page is
      rendered (DOM, CSSOM, layout, paint, composite).

   Q: What does HTTPS add?
   A: TLS encryption and integrity, plus server authentication via a
      certificate from a trusted authority.

   Q: HTTP/1.1 vs HTTP/2 vs HTTP/3?
   A: 1.1 handles one request at a time per connection; 2 multiplexes many
      requests over one TCP connection with binary frames and header
      compression; 3 runs on QUIC/UDP to avoid TCP head-of-line blocking
      and connect faster.

   Q: REST vs GraphQL?
   A: REST exposes resources per URL, simple and HTTP-cacheable, but can
      over- or under-fetch. GraphQL lets the client request exactly the
      fields it needs from one endpoint with a typed schema, at the cost of
      harder caching and more complexity.
   ============================================================ */
