# 23_Frontend_System_Design 1 — What the interview is, the RADIO framework, the checklist

Docs: [GreatFrontEnd — front end system design](https://www.greatfrontend.com/front-end-system-design-playbook) · [web.dev](https://web.dev/learn) · [patterns.dev](https://www.patterns.dev)

---

## ==== WHAT A FRONTEND SYSTEM DESIGN INTERVIEW IS ====

You get a vague product ("Design a news feed", "Design an autocomplete", "Design a chat app")
and ~45 minutes. There is no single right answer. They watch **how you think**:

- do you ask questions before building? (scope, users, scale)
- can you split the UI into components and decide where state lives?
- can you design the data model and the API the frontend needs?
- do you know the trade-offs (pagination type, real-time technique, rendering strategy)?
- do you think about performance, accessibility, errors, offline, security?
- do you communicate clearly and drive the conversation?

It's different from a backend system design: less about databases and servers,
more about **client architecture, data flow, API contract, rendering and UX**.

---

## ==== THE RADIO FRAMEWORK (use it as your structure) ====

| Step | Time | What you do |
|---|---|---|
| **R**equirements | ~5 min | Clarify functional requirements (what it does) and non-functional ones (performance, devices, offline, a11y, i18n, scale). Agree on the core scope. |
| **A**rchitecture | ~10 min | Draw the main parts: components, client-side store/cache, server/API, and how data flows between them. |
| **D**ata model | ~5 min | The entities and their fields on the client; what is server state vs client state; normalized or not. |
| **I**nterface (API) | ~10 min | The API between client and server (endpoints, params, response shape, pagination, real-time channel) and between components (props/events). |
| **O**ptimizations | ~15 min | Deep dives: performance, network, rendering, a11y, i18n, offline, security, error states, observability. Pick the 2-3 that matter most for THIS product. |

Say the steps out loud: *"Let me first clarify requirements, then sketch the architecture..."*

---

## ==== R — QUESTIONS TO ASK (pick the relevant ones) ====

- Who uses it, on what devices? Mobile-first? Slow networks (Egypt 3G/4G)?
- What are the core features for this interview? What's out of scope?
- How much data? (10 items or 10,000? how many users at once?)
- How fresh must the data be? (real-time, seconds, minutes)
- Does it need SEO? (public page vs behind a login -> SSR vs SPA)
- Offline support? Internationalization / RTL? Accessibility level?
- Which existing APIs do we have, or do we design them?

Then **summarize** the agreed scope in 2-3 sentences before moving on.

---

## ==== A — ARCHITECTURE SKETCH (a typical shape) ====

```
┌────────────────────────────── Client ──────────────────────────────┐
│  View (components)  ──events──▶  Controller / hooks                 │
│        ▲                              │                             │
│        └──── state ◀── Client store ◀─┤  (UI state: Zustand/context)│
│                         Server cache ◀┘  (React Query: server state)│
│                              │                                      │
└──────────────────────────────┼──────────────────────────────────────┘
                               │ HTTP (REST/GraphQL) · SSE · WebSocket
                         ┌─────▼─────┐
                         │  API/BFF  │──▶ services, DB, CDN for assets/images
                         └───────────┘
```

Name the components (e.g. `SearchInput`, `ResultsList`, `ResultItem`) and the
responsibilities of each. Mention where state lives (21_React/13_State_Management/1).

---

## ==== D — DATA MODEL ====

- List the entities with the fields the **UI** needs: `Post { id, author: User, text, media[], createdAt, likeCount, likedByMe }`
- Server state (cached copy: posts, users) vs client state (draft text, open modal, filters in the URL)
- **Normalize** when the same entity appears in many places (a user's name in 50 posts):
  store `users[id]` once and reference it by id, so one update changes it everywhere.

---

## ==== I — INTERFACE / API ====

- Endpoints with method, params, response shape:
  `GET /api/feed?cursor=abc&limit=20` → `{ items: Post[], nextCursor: string | null }`
- Pagination choice (offset vs **cursor**) and why (22_HTTP_Networking/1, and 3_three.md)
- Real-time channel if needed (polling / SSE / WebSocket — 22_HTTP_Networking/4)
- Errors and status codes, idempotency keys for "create" actions
- Component API: props and callbacks of the main components

---

## ==== O — OPTIMIZATIONS CHECKLIST ====

**Performance**
- Network: caching (HTTP + React Query), prefetching, debouncing, pagination, compression, CDN, image formats/sizes
- Rendering: SSR/SSG for first load & SEO, code splitting + lazy loading, virtualization for long lists, memoization only where measured
- Perceived speed: skeletons, optimistic updates, keeping old data while fetching

**User experience**
- Loading, empty, error and partial states for every async thing
- Retry buttons, offline banner, preserving scroll position, undo
- Responsive layout, touch targets, keyboard support

**Accessibility (15_CSS/1_HTML/4)**
- Semantic elements, labels, focus management (modals, after navigation), ARIA roles for custom widgets (combobox, feed, dialog), live regions for updates

**Internationalization**
- Translations, RTL (logical CSS properties), date/number/currency formatting (`Intl`), long words in German/Arabic

**Security**
- XSS (escape user content, sanitize HTML), CSRF, auth token storage, rate limiting, don't trust the client

**Offline & resilience**
- Service worker caching, IndexedDB, queueing actions while offline, conflict handling

**Observability**
- Error tracking (Sentry), performance monitoring (Web Vitals), analytics events, feature flags for safe rollouts

---

## ==== GOTCHAS ====
- Jumping into code or components before agreeing on requirements.
- Designing everything shallowly instead of going deep on what matters for this product.
- Forgetting loading/empty/error states, accessibility and mobile.
- Saying "use Redux" without saying WHAT state and WHY.
- Not explaining trade-offs: every choice has a "because" and a "the downside is".
- Talking for 10 minutes without checking in with the interviewer.

---

## ==== QUICK REVIEW ====

**Q: What is RADIO?**
A: Requirements, Architecture, Data model, Interface (API), Optimizations — a structure for frontend system design answers.

**Q: What do you ask first?**
A: Core features and scope, users/devices/network, data size and freshness, SEO needs, offline, i18n/a11y requirements, existing APIs.

**Q: How do you decide where state lives?**
A: Server data in a server cache (React Query), shareable UI state in the URL, local UI state in components, cross-cutting client state in a small store/context.

**Q: Name optimization areas you'd discuss.**
A: Network (caching, pagination, prefetch), rendering (SSR, code splitting, virtualization), perceived performance (skeletons, optimistic UI), a11y, i18n, offline, security, observability.
