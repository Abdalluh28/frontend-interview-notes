// Run with: node 1_one.js        (Node 18+, no npm install needed)
// 22_HTTP_Networking 1 — HTTP request/response, methods, status codes, headers, REST API design
// Docs: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status
// The file starts a tiny local API server, sends real requests to it with fetch, and prints what happens.

const http = require("node:http");

/* ============================================================
   WHAT HTTP IS

   HTTP = the request/response protocol the web runs on.
   - CLIENT (browser, fetch, Postman, a mobile app) sends a REQUEST
   - SERVER answers with a RESPONSE
   - STATELESS: every request stands alone; the server doesn't remember
     the previous one. "Memory" (who is logged in) is added on top with
     cookies or tokens (3_three.js).
   - Text-based in HTTP/1.1 (binary frames in HTTP/2 and 3, same meaning: 5_five.js)
   - HTTPS = HTTP inside an encrypted TLS connection

   A REQUEST:                                  A RESPONSE:
     POST /api/orders?notify=true HTTP/1.1       HTTP/1.1 201 Created
     Host: shop.com                              Content-Type: application/json
     Content-Type: application/json              Location: /api/orders/42
     Authorization: Bearer eyJhbGci...           Cache-Control: no-store

     {"productId": 7, "qty": 2}                  {"id": 42, "status": "pending"}
   method + path (+ query) + headers + optional body
                                               status line + headers + optional body
   ============================================================ */


/* ============================================================
   METHODS
   GET     read a resource. No body. SAFE (changes nothing) + IDEMPOTENT. Cacheable.
   POST    create / trigger an action. NOT idempotent: sending it twice may
           create two orders (that's why "pay" buttons get disabled and APIs
           use idempotency keys).
   PUT     REPLACE the whole resource. Idempotent (same request twice = same result).
   PATCH   PARTIAL update ({ "status": "shipped" }). Usually not guaranteed idempotent.
   DELETE  remove. Idempotent (deleting twice leaves the same state).
   HEAD    like GET but headers only (does it exist? how big?)
   OPTIONS what's allowed? (CORS preflight: 15_CSS/6_Browser/3)

   SAFE = read-only. IDEMPOTENT = repeating it has the same effect as doing
   it once — that's what makes automatic RETRIES safe (React Query retries
   GETs, not mutations).
   ============================================================ */


/* ============================================================
   STATUS CODES (the first digit is the category)
   1xx info            101 Switching Protocols (WebSocket upgrade)
   2xx success         200 OK · 201 Created (+ Location header) · 204 No Content (no body)
   3xx redirect/cache  301 Moved Permanently · 302/307 temporary · 304 Not Modified (2_two.js)
   4xx CLIENT error    400 Bad Request (validation) · 401 Unauthorized (NOT authenticated:
                       no/invalid token -> log in) · 403 Forbidden (authenticated but NOT
                       ALLOWED) · 404 Not Found · 405 Method Not Allowed · 409 Conflict
                       (duplicate email, version clash) · 422 Unprocessable Content (older name: Unprocessable Entity)
                       (valid JSON, invalid data) · 429 Too Many Requests (rate limit)
   5xx SERVER error    500 Internal Server Error · 502 Bad Gateway · 503 Service
                       Unavailable · 504 Gateway Timeout
   Frontend reactions: 401 -> refresh token or go to /login; 403 -> "no permission"
   page; 404 -> not-found UI; 422/400 -> show field errors; 429/503 -> retry later;
   5xx -> generic error + report to monitoring.
   Remember: fetch() only REJECTS on network failure, not on 404/500 -> check res.ok.
   ============================================================ */


/* ============================================================
   IMPORTANT HEADERS
   Request:  Host, Accept (what formats I want), Content-Type (format of MY body),
             Authorization (Bearer token), Cookie, User-Agent, Origin (CORS),
             If-None-Match / If-Modified-Since (caching), Accept-Language
   Response: Content-Type, Content-Length, Set-Cookie, Cache-Control, ETag,
             Location (where the new resource is / redirect target),
             Access-Control-Allow-* (CORS), Retry-After (429/503)
   Content-Type examples: application/json, text/html; charset=utf-8,
   multipart/form-data (file uploads), application/x-www-form-urlencoded (classic forms)
   ============================================================ */


/* ============================================================
   REST API DESIGN (what a good backend gives you, and what you'll design with backend devs)
   - URLs are RESOURCES (nouns, plural), methods are the VERBS:
       GET    /api/orders              list
       GET    /api/orders/42           one
       POST   /api/orders              create
       PATCH  /api/orders/42           update part
       DELETE /api/orders/42           delete
       GET    /api/customers/7/orders  nested: orders of customer 7
     ❌ /api/getOrders, /api/createOrder, /api/deleteOrder?id=42
   - filtering / sorting / pagination in the QUERY STRING:
       /api/products?category=fruit&sort=-price&page=2&limit=20
     offset pagination (page/limit) or cursor pagination (?after=abc123:
     stable for feeds — 23_Frontend_System_Design/3)
   - consistent error shape: { "message": "...", "errors": [{ "field": "email", "message": "taken" }] }
   - correct status codes (not 200 with { "error": true })
   - versioning: /api/v1/... when breaking changes happen
   - actions that aren't CRUD: POST /api/orders/42/cancel (pragmatic)
   ============================================================ */


// ---------------------------------------------------------------- the demo API
let orders = [
  { id: 1, item: "Mango", qty: 2, status: "pending" },
  { id: 2, item: "Apples", qty: 1, status: "shipped" },
];

function send(res, status, body, headers = {}) {
  const json = body === undefined ? "" : JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json", ...headers });
  res.end(json);
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => resolve(data ? JSON.parse(data) : null));
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const match = url.pathname.match(/^\/api\/orders(?:\/(\d+))?$/);
  if (!match) return send(res, 404, { message: "Route not found" });

  if (req.headers.authorization !== "Bearer demo-token") {
    return send(res, 401, { message: "Missing or invalid token" });
  }

  const id = match[1] && Number(match[1]);
  const order = id && orders.find((o) => o.id === id);

  if (req.method === "GET" && !id) {
    const status = url.searchParams.get("status");                // filtering via the query string
    return send(res, 200, status ? orders.filter((o) => o.status === status) : orders);
  }
  if (req.method === "GET" && id) return order ? send(res, 200, order) : send(res, 404, { message: `Order ${id} not found` });

  if (req.method === "POST" && !id) {
    const body = await readBody(req);
    if (!body?.item || !(body.qty > 0)) {
      return send(res, 422, { message: "Validation failed", errors: [{ field: "qty", message: "Must be > 0" }] });
    }
    const created = { id: orders.length + 1, status: "pending", ...body };
    orders.push(created);
    return send(res, 201, created, { Location: `/api/orders/${created.id}` });
  }
  if (req.method === "PATCH" && id) {
    if (!order) return send(res, 404, { message: `Order ${id} not found` });
    Object.assign(order, await readBody(req));
    return send(res, 200, order);
  }
  if (req.method === "DELETE" && id) {
    orders = orders.filter((o) => o.id !== id);
    return send(res, 204);                                          // 204: success, no body
  }
  send(res, 405, { message: `${req.method} not allowed here` }, { Allow: "GET, POST, PATCH, DELETE" });
});

// ---------------------------------------------------------------- the client side
async function call(base, method, path, { body, token = "demo-token" } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      Accept: "application/json",
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  const location = res.headers.get("location");
  console.log(
    `${method.padEnd(6)} ${path.padEnd(28)} -> ${res.status} ${res.statusText}` +
      (location ? `  (Location: ${location})` : "") +
      (text ? `\n         ${text}` : "")
  );
  return res;
}

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  console.log("--- CRUD on a REST resource ---");
  await call(base, "GET", "/api/orders");
  await call(base, "GET", "/api/orders?status=shipped");
  await call(base, "POST", "/api/orders", { body: { item: "Kiwi", qty: 3 } });
  await call(base, "PATCH", "/api/orders/1", { body: { status: "shipped" } });
  await call(base, "DELETE", "/api/orders/2");

  console.log("\n--- errors the frontend must handle ---");
  await call(base, "GET", "/api/orders/99");                                // 404
  await call(base, "POST", "/api/orders", { body: { item: "Kiwi", qty: 0 } }); // 422 + field errors
  await call(base, "GET", "/api/orders", { token: null });                  // 401
  await call(base, "PUT", "/api/orders");                                   // 405

  console.log("\n--- fetch does NOT throw on 404 ---");
  const res = await fetch(base + "/api/orders/99", { headers: { Authorization: "Bearer demo-token" } });
  console.log("fetch resolved anyway. res.ok =", res.ok, "-> always check res.ok and throw yourself");

  server.close();
});


/* ============================================================
   GOTCHAS
   - fetch resolves on 4xx/5xx; only network errors reject.
   - 401 vs 403 mixed up (401 = who are you? 403 = I know you, you can't).
   - Retrying POST automatically can create duplicates (not idempotent).
   - GET requests with side effects (GET /deleteUser?id=1) — crawlers and
     prefetching WILL call them.
   - Sending JSON without Content-Type: application/json -> the server may not parse it.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What does "HTTP is stateless" mean?
   A: Each request is independent; the server keeps no memory between them.
      Sessions/tokens (cookies, Authorization header) add identity on top.

   Q: PUT vs PATCH? POST vs PUT?
   A: PUT replaces the whole resource (idempotent); PATCH changes part of it.
      POST creates/triggers (not idempotent); PUT to a known URL replaces it.

   Q: What does idempotent mean and why does it matter?
   A: Repeating the request has the same effect as sending it once (GET,
      PUT, DELETE). It makes retries safe.

   Q: 401 vs 403?
   A: 401: not authenticated (no or invalid credentials). 403: authenticated
      but not allowed.

   Q: How do you design REST endpoints for orders?
   A: Plural noun resources with HTTP methods (GET/POST /orders, GET/PATCH/
      DELETE /orders/:id), filters and pagination in the query string,
      correct status codes, a consistent error format.
   ============================================================ */
