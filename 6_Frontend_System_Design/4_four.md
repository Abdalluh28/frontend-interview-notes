# 23_Frontend_System_Design 4 — Design a Chat app (WhatsApp Web / Messenger / support chat)

Docs: [WebSockets API](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API) · [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) · [ARIA log role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/log_role)

---

## ==== R — REQUIREMENTS ====

**Functional**
- List of conversations (last message, unread count), open a conversation
- Send and receive text messages in real time; message status (sending → sent → delivered → read)
- Load older messages when scrolling up
- Typing indicator, online status (nice to have)

**Non-functional**
- Low latency (< ~200ms to show a sent/received message)
- Works on flaky mobile networks: reconnect, don't lose messages
- Messages in the right order, no duplicates
- Accessible; RTL text mixed with LTR (Arabic + English)

---

## ==== A — ARCHITECTURE ====

```
<ChatApp>
 ├── <ConversationList>        conversations sorted by last activity, unread badges
 └── <ConversationView>
       ├── <MessageList>        role="log", reversed infinite scroll (older on top), virtualized
       │     └── <MessageBubble> status icon (⏳ ✓ ✓✓ blue ✓✓)
       ├── <TypingIndicator>
       └── <Composer>           textarea, send on Enter (Shift+Enter = newline)

ChatClient (one per app, outside React)
 ├── WebSocket connection: connect, heartbeat, reconnect with backoff
 ├── outbox queue (pending messages, persisted)
 └── event bus → updates the message store/cache → React re-renders
Storage: in-memory store (Zustand / React Query cache) + IndexedDB for recent history & outbox
```

Why a client outside React: one long-lived connection shared by all components, not tied to
component mount/unmount (components subscribe; 21_React/4_Effects).

---

## ==== D — DATA MODEL ====

```ts
type Message = {
  id: string;            // server id (after ack)
  clientId: string;      // generated on the client (uuid) → dedupe + match the server ack
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;     // server time is the source of truth for ordering
  status: "sending" | "sent" | "delivered" | "read" | "failed";
};
type Conversation = { id: string; participants: string[]; lastMessage?: Message; unreadCount: number };
```

---

## ==== I — API ====

**HTTP (history, lists — cacheable, paginated)**
```
GET /api/conversations?cursor=...
GET /api/conversations/:id/messages?before=<messageId>&limit=30    (cursor going backwards)
```
**WebSocket events (real-time)** — `wss://chat.app.com/ws` (auth with token/cookie on connect)
```
client → server: { type: "message:send", clientId, conversationId, text }
server → client: { type: "message:ack", clientId, id, createdAt }        // your message saved
server → client: { type: "message:new", message }                        // someone else's message
client → server: { type: "message:read", conversationId, upToId }
both:            { type: "typing", conversationId, isTyping }  ·  ping/pong heartbeats
```
Why WebSocket here (not SSE): both sides send frequently and need low latency (22_HTTP_Networking/4).

---

## ==== O — DEEP DIVES ====

**1. Sending a message (optimistic, reliable)**
1. Create `clientId`, show the bubble immediately with status `sending`
2. Put it in the **outbox** (memory + IndexedDB) and send over the socket
3. On `ack` → set the server `id`, `createdAt`, status `sent`; remove from outbox
4. No ack after N seconds / socket down → keep in outbox, retry on reconnect; after retries → `failed` with "Tap to retry"
5. The server dedupes by `clientId` (retries don't create duplicates — idempotency)

**2. Connection management**
- Reconnect with **exponential backoff + jitter** (1s, 2s, 4s... max 30s); "Connecting..." banner
- Heartbeat ping/pong to detect dead connections
- After reconnect: **fetch missed messages** since the last known message id, then flush the outbox
- `online`/`offline` browser events and `visibilitychange` (reconnect when the tab comes back)

**3. Ordering & duplicates**
- Order by server `createdAt` (+ id as tie-breaker), not client clocks
- Insert into the right place (binary search) if messages arrive out of order
- Dedupe by `id` / `clientId` (the same message can come from history fetch AND the socket)

**4. Message list UX**
- Starts scrolled to the bottom; loading older messages on scroll up must **keep the scroll position** (measure height before/after)
- Auto-scroll on new message only if the user is already near the bottom; otherwise a "↓ 2 new messages" button
- Virtualize long conversations (reverse lists are tricky: react-virtuoso supports them)

**5. Read receipts & unread counts**
- Mark as read when messages are actually visible (IntersectionObserver) and the tab is visible
- Batch read events (send the highest id once, not per message)

**6. Typing indicator**
- Throttle "typing" events (e.g. once every 3s), auto-expire on the receiver after ~5s

**7. Offline / persistence**
- Recent conversations and messages in IndexedDB → instant load and offline reading
- Outbox persisted so a reload doesn't lose unsent messages

**8. Accessibility & i18n**
- `role="log"` + `aria-live="polite"` for new incoming messages (not for history loads)
- Keyboard: Enter to send, navigation between conversations, visible focus
- `dir="auto"` on each bubble for mixed Arabic/English text; times with `Intl.DateTimeFormat`

**9. Security**
- Render text with `textContent` (no HTML injection), sanitize links, rate-limit sending
- Re-check permissions on the server for every event (can this user post in this conversation?)

---

## ==== GOTCHAS ====
- Opening a WebSocket inside a component effect → duplicate connections on re-render / StrictMode.
- No dedupe → messages appear twice after reconnect.
- Trusting client timestamps → wrong order between devices.
- Losing the scroll position when prepending older messages.
- Sending "read" for messages the user never saw (background tab).

---

## ==== QUICK REVIEW ====

**Q: Why WebSockets for chat?**
A: Low-latency, two-way, frequent messages from both sides; polling/SSE fit one-directional or infrequent updates.

**Q: How do you make sending reliable?**
A: Optimistic bubble with a client-generated id, persisted outbox, server ack, retries on reconnect, server-side dedupe by client id, failed state with manual retry.

**Q: What happens when the connection drops?**
A: Show the state, reconnect with exponential backoff and jitter, fetch messages missed since the last id, then flush the outbox.

**Q: How do you load older messages without breaking scroll?**
A: Cursor pagination backwards; measure the scroll height before and after prepending and restore the offset; virtualize long histories.
