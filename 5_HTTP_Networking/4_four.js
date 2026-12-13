// Run with: node 4_four.js        (Node 18+; the WebSocket part needs Node 22+ for the built-in client)
// 22_HTTP_Networking 4 — Real-time: polling, long polling, Server-Sent Events, WebSockets — and how to choose
// Docs: https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events | https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API
// The demo runs all four techniques against one local server (the WebSocket server is written from scratch to show the handshake).

const http = require("node:http");
const crypto = require("node:crypto");

/* ============================================================
   THE PROBLEM
   HTTP is request -> response: the SERVER can't start talking. But apps need
   updates pushed to them: new chat messages, order status ("out for
   delivery"), notifications, live dashboards (a restaurant KDS!), stock prices.
   Four techniques, from simplest to most powerful:
   ============================================================ */


/* ============================================================
   1. (SHORT) POLLING — ask again every N seconds
       setInterval(() => fetch("/api/orders/42"), 5000)
       React Query: useQuery({ ..., refetchInterval: 5000 })
   + trivial, works everywhere, plain HTTP and caching
   - delay up to N seconds, many useless requests ("nothing new")
   Good enough for: dashboards refreshing every 30s, job status.
   ============================================================ */


/* ============================================================
   2. LONG POLLING — ask, and the server WAITS until it has something
   client: GET /api/updates?since=10  -> server holds the request open
   until a new event happens (or ~30s timeout) -> responds -> client
   immediately sends the next request.
   + near real-time over plain HTTP
   - a hanging request per client, reconnect logic, ordering by `since`
   Mostly a fallback today (it's what libraries used before WebSockets).
   ============================================================ */


/* ============================================================
   3. SERVER-SENT EVENTS (SSE) — one long HTTP response the server keeps writing to
   Content-Type: text/event-stream; each message:
       id: 3
       event: status
       data: {"orderId":42,"status":"shipped"}
       (blank line)
   Browser API: const es = new EventSource("/api/stream");
                es.addEventListener("status", (e) => JSON.parse(e.data));
   + ONE direction server -> client, simple, plain HTTP (works with proxies,
     HTTP/2), AUTOMATIC reconnection with Last-Event-ID
   - text only; client -> server still uses normal requests
   Good for: notifications, live feeds, progress, order tracking, and
   streaming AI responses token by token (ChatGPT-style UIs use SSE/streams).
   ============================================================ */


/* ============================================================
   4. WEBSOCKETS — a full-duplex, persistent connection
   Starts as HTTP: GET with Upgrade: websocket + Sec-WebSocket-Key
   -> server answers 101 Switching Protocols + Sec-WebSocket-Accept
   -> from then on both sides send small FRAMES anytime (ws:// or wss://).
   Browser API: const ws = new WebSocket("wss://api.app.com/chat");
                ws.onmessage = (e) => ...; ws.send(JSON.stringify(msg));
   + two-way, low latency, low overhead per message
   - stateful connections (harder to scale: sticky sessions / pub-sub like
     Redis), YOU handle reconnection, heartbeats, auth, message ordering
   Good for: chat, multiplayer/collaboration (Figma, Google Docs), live trading.
   Libraries: Socket.IO (rooms, reconnection, fallbacks), Spring Boot
   WebSocket + STOMP, Pusher/Ably (hosted).
   ============================================================ */


/* ============================================================
   HOW TO CHOOSE
   updates every few seconds/minutes are fine        -> polling (refetchInterval)
   server pushes, client rarely sends                -> SSE
   both sides talk constantly, low latency            -> WebSocket
   Ask in interviews / system design: how fresh must the data be? who sends
   messages? how many clients? what happens offline/on reconnect? (23_Frontend_System_Design/4)
   ============================================================ */


// ---------------------------------------------------------------- demo server
let orderStatus = "pending";
const statuses = ["pending", "preparing", "out for delivery", "delivered"];
let waiting = []; // long-poll requests waiting for a change

function advanceStatus() {
  orderStatus = statuses[Math.min(statuses.indexOf(orderStatus) + 1, statuses.length - 1)];
  waiting.forEach((res) => res.end(JSON.stringify({ status: orderStatus })));
  waiting = [];
}

const server = http.createServer((req, res) => {
  if (req.url === "/api/status") {                         // polling
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ status: orderStatus }));
  }
  if (req.url === "/api/status/long-poll") {               // long polling: answer later
    res.writeHead(200, { "Content-Type": "application/json" });
    return waiting.push(res);
  }
  if (req.url === "/api/stream") {                         // SSE
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
    let id = 0;
    const timer = setInterval(() => {
      id++;
      res.write(`id: ${id}\nevent: status\ndata: ${JSON.stringify({ step: id, status: statuses[id] ?? "delivered" })}\n\n`);
      if (id === 3) { clearInterval(timer); res.end(); }
    }, 150);
    return;
  }
  res.writeHead(404).end();
});

// --- a minimal WebSocket server (real apps use the `ws` package / Socket.IO / Spring) ---
server.on("upgrade", (req, socket) => {
  const key = req.headers["sec-websocket-key"];
  const accept = crypto.createHash("sha1").update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
  socket.write(
    "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n" +
      `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );
  const sendText = (text) => {
    const payload = Buffer.from(text);                     // small frames only (< 126 bytes) in this demo
    socket.write(Buffer.concat([Buffer.from([0x81, payload.length]), payload]));
  };
  socket.on("data", (buf) => {
    // one TCP chunk can contain SEVERAL frames (two quick sends) -> read them in a loop
    let offset = 0;
    while (offset < buf.length) {
      const opcode = buf[offset] & 0x0f;
      if (opcode === 0x8) return socket.end();             // close frame
      const len = buf[offset + 1] & 0x7f;                  // small frames only; client frames are always MASKED
      const mask = buf.subarray(offset + 2, offset + 6);
      const payload = buf.subarray(offset + 6, offset + 6 + len);
      const data = Buffer.from(payload.map((b, i) => b ^ mask[i % 4])).toString();
      sendText(`server got "${data}"`);
      offset += 6 + len;
    }
  });
  sendText("welcome to the chat");
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;

  console.log("--- 1. polling: 3 requests, status changes in between ---");
  for (let i = 0; i < 3; i++) {
    const { status } = await (await fetch(base + "/api/status")).json();
    console.log(`poll #${i + 1}:`, status);
    if (i === 1) advanceStatus();
    await sleep(100);
  }

  console.log("\n--- 2. long polling: the request waits until something changes ---");
  const started = Date.now();
  const pending = fetch(base + "/api/status/long-poll").then((r) => r.json());
  setTimeout(advanceStatus, 400); // the "event" happens 400ms later
  const update = await pending;
  console.log(`answered after ${Date.now() - started}ms with:`, update.status);

  console.log("\n--- 3. Server-Sent Events: one response, many messages ---");
  const res = await fetch(base + "/api/stream");
  console.log("Content-Type:", res.headers.get("content-type"));
  const decoder = new TextDecoder();
  for await (const chunk of res.body) {
    for (const message of decoder.decode(chunk).split("\n\n").filter(Boolean)) {
      console.log("event received:", message.replace(/\n/g, " | "));
    }
  }

  console.log("\n--- 4. WebSocket: two-way messages ---");
  if (typeof WebSocket === "undefined") {
    console.log("(skipped: this Node version has no built-in WebSocket client; Node 22+ has one)");
    server.closeAllConnections?.();
    return server.close();
  }
  const ws = new WebSocket(`ws://localhost:${server.address().port}/chat`);
  let received = 0;
  ws.onopen = () => console.log("connected (HTTP 101 upgrade done)");
  ws.onmessage = (e) => {
    console.log("server ->", e.data);
    received++;
    if (received === 1) { ws.send("hi from the client"); ws.send("second message"); }
    if (received === 3) {
      ws.close();
      server.closeAllConnections?.(); // also drop the idle keep-alive connections fetch left open
      server.close();
    }
  };
});


/* ============================================================
   GOTCHAS
   - Polling too often (every 500ms for every user) = self-inflicted DDoS.
   - SSE over HTTP/1.1: browsers allow ~6 connections per domain; many tabs
     with EventSource can exhaust them (HTTP/2 fixes this).
   - WebSockets: no automatic reconnect -> backoff + resubscribe + fetch
     missed messages after reconnect.
   - Proxies/load balancers may cut idle connections -> heartbeats (ping/pong).
   - Auth for WebSockets: send a token on connect (query/first message) or
     rely on cookies; re-check permissions per message on the server.
   - Close connections in effect cleanups (21_React/4_Effects/2).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Polling vs long polling vs SSE vs WebSockets?
   A: Polling asks repeatedly; long polling holds each request until data
      exists; SSE keeps one HTTP response open for server-to-client events
      with auto-reconnect; WebSockets give a persistent two-way connection.

   Q: When would you choose SSE over WebSockets?
   A: When only the server pushes (notifications, feeds, progress, streaming
      AI text): simpler, plain HTTP, automatic reconnection.

   Q: How does a WebSocket connection start?
   A: An HTTP request with Upgrade: websocket; the server replies 101
      Switching Protocols, then both sides exchange frames.

   Q: What must a real-time client handle?
   A: Reconnection with backoff, missed messages after reconnect, ordering,
      duplicates, heartbeats, auth, and cleanup on unmount.
   ============================================================ */
