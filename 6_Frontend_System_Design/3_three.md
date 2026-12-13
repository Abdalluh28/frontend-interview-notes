# 23_Frontend_System_Design 3 — Design a News Feed (Facebook / X / LinkedIn style)

Docs: [GreatFrontEnd news feed](https://www.greatfrontend.com/questions/system-design/news-feed-facebook) · [TanStack Virtual](https://tanstack.com/virtual) · [ARIA feed role](https://www.w3.org/WAI/ARIA/apg/patterns/feed/)

---

## ==== R — REQUIREMENTS ====

**Functional**
- Scrollable feed of posts (text, images, author, time, like/comment counts)
- Infinite scroll: load more at the bottom
- Like a post, create a post
- See that new posts arrived ("3 new posts" pill) without the list jumping

**Non-functional**
- Fast first load (it's the home page), smooth scrolling on low-end phones
- Long sessions: hundreds of posts without slowing down
- Accessible, works on slow networks, images optimized

---

## ==== A — ARCHITECTURE ====

```
<FeedPage>
 ├── <Composer>                     create post (optimistic)
 ├── <NewPostsBanner>               "3 new posts" → click = prepend + scroll to top
 └── <FeedList>                     virtualized, role="feed"
       ├── <PostCard>×N             article, aria-posinset/setsize
       │     ├── <PostHeader> <PostBody> <MediaGallery> <PostActions>
       └── <LoadMoreSentinel>       IntersectionObserver → fetchNextPage()

Data: useInfiniteQuery(["feed"])  ·  normalized users/posts  ·  SSE/poll for "new posts"
Rendering: SSR the first page (fast first paint + SEO if public), then client-side
```

---

## ==== D — DATA MODEL ====

```ts
type Post = {
  id: string; authorId: string; text: string; media: Media[];
  createdAt: string; likeCount: number; commentCount: number; likedByMe: boolean;
};
type User = { id: string; name: string; avatarUrl: string };
type Media = { url: string; width: number; height: number; blurhash?: string };
type FeedPage = { items: Post[]; users: Record<string, User>; nextCursor: string | null };
```
- `width/height` on media → reserve space, no layout shift (CLS)
- users sent once per page and normalized (a name change updates all posts)

---

## ==== I — API ====

```
GET  /api/feed?cursor=<opaque>&limit=10   → FeedPage
POST /api/posts                           → Post            (Idempotency-Key header)
POST /api/posts/:id/like  | DELETE ...    → { likeCount, likedByMe }
GET  /api/feed/new-count?since=<id>       → { count }       (poll every 30-60s)  or SSE /api/feed/stream
```

**Why cursor pagination, not page numbers?** New posts are inserted at the top all the time.
With `?page=2`, every new post shifts the list → duplicates or skipped posts.
A cursor ("posts older than X") is stable (22_HTTP_Networking/1, 21_React/14_React_Query/4).

---

## ==== O — DEEP DIVES ====

**1. Infinite scroll**
- `useInfiniteQuery` + `getNextPageParam: (last) => last.nextCursor ?? undefined`
- Trigger with an **IntersectionObserver** sentinel ~1 screen before the end (prefetch early)
- Keep a "Load more" button fallback (keyboard users, footer reachability)

**2. Virtualization** (hundreds of posts = thousands of DOM nodes)
- Render only visible posts + buffer (TanStack Virtual, react-virtuoso) — **variable heights** need measuring
- Or simpler: `content-visibility: auto` on cards for off-screen rendering savings
- Cap memory: `maxPages` in the infinite query for very long sessions

**3. New posts without jumping**
- Don't insert new posts at the top while the user reads → show a banner; insert on click
- Detect with polling (`refetchInterval`) or SSE (22_HTTP_Networking/4)

**4. Optimistic interactions**
- Like: update `likedByMe`/`likeCount` in the cache instantly, rollback on error (21_React/14_React_Query/3)
- Create post: show it immediately with a "sending" state; replace with the server version

**5. Images & media**
- Responsive images (`srcset`/`sizes`), modern formats (AVIF/WebP), CDN resizing
- `loading="lazy"` except the first visible ones; blur placeholder
- Videos: don't autoplay with sound, pause off-screen (IntersectionObserver)

**6. Rendering strategy**
- SSR/streaming for the first page (fast LCP), hydrate, then client fetching for next pages
- Skeleton cards for loading; keep scroll position when coming back from a post (cache + `scrollRestoration`)

**7. Accessibility**
- `role="feed"` with `article` items, `aria-busy` while loading, `aria-posinset`/`aria-setsize`
- Focus doesn't jump when items are added; announce "10 more posts loaded"
- Respect reduced motion

**8. Errors & edge cases**
- Failed next page → inline "Retry" at the bottom (keep what's loaded)
- Deleted posts, empty feed for new users, offline banner

---

## ==== GOTCHAS ====
- Offset pagination on a live feed → duplicates/skips.
- Rendering every loaded post forever → memory and scroll jank.
- Inserting new posts at the top while reading → the content jumps.
- Images without dimensions → layout shift while scrolling.
- Infinite scroll with no way to reach the footer or retry.

---

## ==== QUICK REVIEW ====

**Q: Why cursor-based pagination for a feed?**
A: Items are constantly added; offsets shift and cause duplicates or skips, while a cursor (items after/before X) stays stable.

**Q: How do you keep a long feed fast?**
A: Virtualize the list (render only visible items), cap pages in memory, lazy-load media with known dimensions, avoid unnecessary re-renders.

**Q: How do you show new posts?**
A: Poll a count endpoint or listen via SSE, show a "new posts" banner, and insert them when the user asks, so the list doesn't jump.

**Q: How do likes feel instant?**
A: Optimistic updates in the client cache with rollback on failure and server reconciliation afterwards.
