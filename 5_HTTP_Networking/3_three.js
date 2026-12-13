// Run with: node 3_three.js        (Node 18+, no npm install needed)
// 22_HTTP_Networking 3 — Authentication: sessions + cookies vs JWT, access & refresh tokens, OAuth 2.0 / OpenID Connect, authorization
// Docs: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies | https://jwt.io/introduction | https://oauth.net/2/
// The demo builds BOTH login styles from scratch with Node's crypto module, so you can see exactly what is inside.
// (frontend side of auth: 21_React/15_Architecture/3 · cookies/XSS/CSRF: 15_CSS/6_Browser/3)

const http = require("node:http");
const crypto = require("node:crypto");

/* ============================================================
   AUTHENTICATION vs AUTHORIZATION
   Authentication (AuthN): WHO are you?    login, password, token -> 401 if it fails
   Authorization  (AuthZ): WHAT may you do? roles/permissions    -> 403 if it fails
   HTTP is stateless (1_one.js), so after login every request must carry
   proof of identity. Two classic ways: a SESSION ID in a cookie, or a TOKEN (JWT).
   ============================================================ */


/* ============================================================
   1. SESSIONS + COOKIES (stateful)
   login -> server creates a session in its store (memory/Redis/DB):
            { sessionId: "f3a9...", userId: 7, expires: ... }
         -> responds Set-Cookie: sid=f3a9...; HttpOnly; Secure; SameSite=Lax
   next requests -> the BROWSER sends Cookie: sid=f3a9... automatically
         -> server looks the session up -> knows the user
   logout -> server DELETES the session: instantly invalid everywhere
   + easy to revoke, the cookie is just a random id (no data), HttpOnly = safe from XSS
   - server must store sessions (shared store when you have many servers),
     cookies need CSRF protection, cross-domain APIs/mobile apps are harder
   ============================================================ */


/* ============================================================
   2. JWT — JSON Web Token (stateless)
   A string with 3 base64url parts:   HEADER.PAYLOAD.SIGNATURE
     header:    {"alg":"HS256","typ":"JWT"}
     payload:   {"sub":"7","role":"admin","exp":1767225600}   (CLAIMS)
     signature: HMAC-SHA256(header + "." + payload, SERVER_SECRET)
   The server verifies the SIGNATURE with its secret: if anyone changes the
   payload, the signature no longer matches. No lookup needed -> scales easily.
   ⚠ The payload is ENCODED, NOT ENCRYPTED: anyone can read it (paste one
     into jwt.io). Never put passwords or secrets in it.
   ⚠ It can't be revoked before `exp` unless you add a blocklist -> keep
     access tokens SHORT-lived (5-15 min).
   Sent as: Authorization: Bearer <token>   (or inside an HttpOnly cookie)
   ============================================================ */


/* ============================================================
   ACCESS TOKEN + REFRESH TOKEN
   access token:  short-lived (minutes), sent with every API request
   refresh token: long-lived (days), used ONLY to get a new access token
                  (POST /auth/refresh), stored safely (HttpOnly cookie), can be
                  revoked server-side and ROTATED (new one each use)
   Frontend flow:
     request -> 401 (expired) -> call /auth/refresh -> got a new access token
     -> retry the original request; refresh failed -> logout -> /login
   Do it in ONE place (the API client interceptor: 21_React/15_Architecture/2),
   and make parallel 401s wait for a single refresh call.
   ============================================================ */


/* ============================================================
   WHICH ONE?
   Web app + your own backend on the same site -> session cookie (HttpOnly)
     is simple and safe; or JWT inside an HttpOnly cookie.
   Several services / mobile apps / third-party API access -> tokens (JWT, OAuth).
   Spring Boot: Spring Security supports both (sessions by default; JWT with
   the OAuth2 resource server).
   Passwords are never stored: the server stores a slow HASH (bcrypt/argon2).
   ============================================================ */


/* ============================================================
   OAuth 2.0 & OpenID Connect ("Login with Google")
   OAuth 2.0 = DELEGATED AUTHORIZATION: an app gets limited access to a
   user's data on another service without seeing their password.
   OpenID Connect (OIDC) = an identity layer on top: adds an ID token (a JWT
   with who the user is) -> used for "Login with Google/Microsoft/GitHub".

   Authorization Code flow + PKCE (the one for SPAs and mobile apps):
   1. app creates a random code_verifier and its hash (code_challenge)
   2. redirect -> accounts.google.com/authorize?client_id&redirect_uri&scope=openid email&code_challenge
   3. user logs in at GOOGLE and approves the scopes
   4. Google redirects back -> yourapp.com/callback?code=XYZ
   5. app (better: your backend) exchanges code + code_verifier -> tokens
      (access token, ID token, maybe refresh token)
   6. your backend creates its own session for the user
   PKCE stops a stolen `code` from being usable without the verifier.
   In practice use a library/provider: Auth.js (Next.js), Clerk, Auth0,
   Keycloak, Firebase Auth, Spring Security OAuth2 Client.
   ============================================================ */


// ---------------------------------------------------------------- tiny JWT implementation (HS256)
const SECRET = "dev-only-secret-change-me";
const b64url = (input) => Buffer.from(input).toString("base64url");
const sign = (data) => crypto.createHmac("sha256", SECRET).update(data).digest("base64url");

function createJwt(payload, expiresInSeconds) {
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64url(JSON.stringify({ ...payload, iat: now(), exp: now() + expiresInSeconds }));
  return `${header}.${body}.${sign(`${header}.${body}`)}`;
}

function verifyJwt(token) {
  const [header, body, signature] = (token ?? "").split(".");
  if (!signature) return { ok: false, reason: "malformed" };
  const expected = sign(`${header}.${body}`);
  const valid = expected.length === signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  if (!valid) return { ok: false, reason: "bad signature (payload was changed?)" };
  const payload = JSON.parse(Buffer.from(body, "base64url").toString());
  if (payload.exp < now()) return { ok: false, reason: "expired" };
  return { ok: true, payload };
}

let clockOffset = 0;                                    // lets the demo "travel in time"
const now = () => Math.floor(Date.now() / 1000) + clockOffset;

// ---------------------------------------------------------------- demo server with BOTH styles
const sessions = new Map();          // sessionId -> { userId, role }
const refreshTokens = new Set();     // valid refresh tokens (revocable)
const USERS = { abdo: { id: "7", role: "admin", password: "secret123" } };

const server = http.createServer(async (req, res) => {
  const json = (status, data, headers = {}) => {
    res.writeHead(status, { "Content-Type": "application/json", ...headers });
    res.end(JSON.stringify(data));
  };
  const body = await new Promise((r) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => r(d ? JSON.parse(d) : {})); });
  const user = USERS[body.username];

  // ---- session style
  if (req.url === "/session/login") {
    if (!user || user.password !== body.password) return json(401, { message: "Invalid credentials" });
    const sid = crypto.randomBytes(16).toString("hex");
    sessions.set(sid, { userId: user.id, role: user.role });
    return json(200, { message: "logged in" }, {
      "Set-Cookie": `sid=${sid}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600`,
    });
  }
  if (req.url === "/session/me") {
    const sid = req.headers.cookie?.match(/sid=(\w+)/)?.[1];
    const session = sessions.get(sid);
    return session ? json(200, session) : json(401, { message: "No valid session" });
  }
  if (req.url === "/session/logout") {
    sessions.delete(req.headers.cookie?.match(/sid=(\w+)/)?.[1]); // revoked instantly
    return json(200, { message: "logged out" }, { "Set-Cookie": "sid=; Max-Age=0; Path=/" });
  }

  // ---- JWT style
  if (req.url === "/jwt/login") {
    if (!user || user.password !== body.password) return json(401, { message: "Invalid credentials" });
    const refresh = crypto.randomBytes(24).toString("hex");
    refreshTokens.add(refresh);
    return json(200, { accessToken: createJwt({ sub: user.id, role: user.role }, 60) }, {
      "Set-Cookie": `refresh=${refresh}; HttpOnly; Secure; SameSite=Strict; Path=/jwt/refresh`,
    });
  }
  if (req.url === "/jwt/me") {
    const result = verifyJwt(req.headers.authorization?.replace("Bearer ", ""));
    return result.ok ? json(200, result.payload) : json(401, { message: result.reason });
  }
  if (req.url === "/jwt/refresh") {
    const refresh = req.headers.cookie?.match(/refresh=(\w+)/)?.[1];
    if (!refreshTokens.has(refresh)) return json(401, { message: "Refresh token invalid" });
    refreshTokens.delete(refresh);                                    // ROTATION: one use only
    const next = crypto.randomBytes(24).toString("hex");
    refreshTokens.add(next);
    return json(200, { accessToken: createJwt({ sub: "7", role: "admin" }, 60) }, {
      "Set-Cookie": `refresh=${next}; HttpOnly; Secure; SameSite=Strict; Path=/jwt/refresh`,
    });
  }
  json(404, { message: "not found" });
});

// ---------------------------------------------------------------- client (Node's fetch has no cookie jar: we copy cookies by hand, the browser does it for you)
const cookieOf = (res) => res.headers.get("set-cookie")?.split(";")[0];

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const post = (path, { body, headers } = {}) =>
    fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body ?? {}) });

  console.log("========== SESSION + COOKIE ==========");
  let res = await post("/session/login", { body: { username: "abdo", password: "secret123" } });
  console.log("login ->", res.status, "| Set-Cookie:", res.headers.get("set-cookie"));
  const sid = cookieOf(res);
  res = await post("/session/me", { headers: { Cookie: sid } });
  console.log("me (with cookie) ->", res.status, await res.text());
  await post("/session/logout", { headers: { Cookie: sid } });
  res = await post("/session/me", { headers: { Cookie: sid } });
  console.log("me after logout ->", res.status, await res.text(), " <- server deleted the session: revoked instantly");

  console.log("\n========== JWT ==========");
  res = await post("/jwt/login", { body: { username: "abdo", password: "secret123" } });
  const { accessToken } = await res.json();
  let refreshCookie = cookieOf(res);
  const [h, p, s] = accessToken.split(".");
  console.log("token:", `${h.slice(0, 16)}… . ${p.slice(0, 16)}… . ${s.slice(0, 16)}…`);
  console.log("payload is only base64 -> anyone can read it:", Buffer.from(p, "base64url").toString());

  res = await post("/jwt/me", { headers: { Authorization: `Bearer ${accessToken}` } });
  console.log("me with token ->", res.status, await res.text());

  const tamperedPayload = b64url(JSON.stringify({ ...JSON.parse(Buffer.from(p, "base64url")), role: "superadmin" }));
  res = await post("/jwt/me", { headers: { Authorization: `Bearer ${h}.${tamperedPayload}.${s}` } });
  console.log("me with a TAMPERED token (role changed) ->", res.status, await res.text());

  clockOffset = 120; // two minutes later: the 60s access token expired
  res = await post("/jwt/me", { headers: { Authorization: `Bearer ${accessToken}` } });
  console.log("2 minutes later ->", res.status, await res.text());

  res = await post("/jwt/refresh", { headers: { Cookie: refreshCookie } });
  const refreshed = await res.json();
  console.log("refresh ->", res.status, "new access token received:", Boolean(refreshed.accessToken));
  res = await post("/jwt/me", { headers: { Authorization: `Bearer ${refreshed.accessToken}` } });
  console.log("retry the request ->", res.status, await res.text());

  res = await post("/jwt/refresh", { headers: { Cookie: refreshCookie } });
  console.log("reusing the OLD refresh token ->", res.status, await res.text(), " <- rotation: each refresh token works once");
  server.close();
});


/* ============================================================
   GOTCHAS
   - Putting secrets/PII in a JWT payload: it's readable by anyone.
   - Long-lived access tokens: can't be revoked -> short expiry + refresh.
   - Storing tokens in localStorage: readable by any injected script (XSS).
   - Cookie-based auth without SameSite/CSRF protection.
   - Checking permissions only in the UI: the API must check every request.
   - Several requests failing with 401 at once -> several refresh calls;
     queue them behind one refresh.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Authentication vs authorization?
   A: Authentication proves who you are (401 when it fails); authorization
      decides what you may do (403 when it fails).

   Q: Session cookies vs JWT?
   A: Sessions keep state on the server and send a random id in an HttpOnly
      cookie (easy revocation, needs a session store). JWTs are signed,
      self-contained tokens verified without a lookup (scale easily, hard to
      revoke, keep them short-lived).

   Q: Is a JWT encrypted?
   A: No, it's base64url-encoded and signed. Anyone can read the payload;
      the signature only prevents tampering.

   Q: Why access + refresh tokens?
   A: Short-lived access tokens limit damage if stolen; a long-lived,
      revocable, rotated refresh token (HttpOnly cookie) gets new ones
      without asking the user to log in again.

   Q: What is OAuth 2.0 / OIDC?
   A: OAuth 2.0 delegates limited access to a user's resources without
      sharing passwords; OIDC adds identity (ID token) for "Login with ...".
      SPAs use the Authorization Code flow with PKCE.
   ============================================================ */
