# HTTP & Networking — My Reference

Same format as `16_UDKJS`: one file per topic, notes in `====` comment blocks, then `GOTCHAS` and `QUICK REVIEW`.
Every file is a **runnable Node script**: it starts a tiny local server, sends real requests to it and prints what happens.

```
cd "D:\first project\22_HTTP_Networking"
node 1_one.js
```
Node 18+ is enough (the WebSocket part of `4_four.js` needs Node 22+). No `npm install`.

| File | Topics |
|---|---|
| 1_one.js | request/response anatomy, methods (safe, idempotent), status codes (401 vs 403...), headers, REST API design, `fetch` and `res.ok` |
| 2_two.js | HTTP caching: Cache-Control (no-cache vs no-store, max-age, immutable), ETag and 304, CDNs, hashed file names |
| 3_three.js | authentication vs authorization, sessions + cookies, JWT built from scratch (tamper, expiry), access + refresh tokens with rotation, OAuth 2.0 / OIDC with PKCE |
| 4_four.js | real-time: polling, long polling, Server-Sent Events, WebSockets (handshake written from scratch), how to choose |
| 5_five.js | what happens when you type a URL (DNS, TCP, TLS), HTTP/1.1 vs 2 vs 3, REST vs GraphQL (over/under-fetching demo), tRPC, gRPC |

Related: browser side of CORS, cookies and storage in `15_CSS/6_Browser/3`; the frontend API layer and auth flow in `21_React/15_Architecture`.
