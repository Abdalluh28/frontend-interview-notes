# 23_Frontend_System_Design 5 — Design an E-commerce product listing, cart & checkout (quick-commerce style)

Docs: [web.dev — rendering on the web](https://web.dev/articles/rendering-on-the-web) · [Core Web Vitals](https://web.dev/articles/vitals) · [Stripe — idempotent requests](https://docs.stripe.com/api/idempotent_requests)

---

## ==== R — REQUIREMENTS ====

**Functional**
- Product listing page (PLP): categories, search, filters (price, brand, in stock), sorting, pagination
- Product details page (PDP): images, price, options (size/weight), stock, add to cart
- Cart: change quantity, remove, see totals; persists for guests and logged-in users
- Checkout: address, delivery slot, payment (cash on delivery / card), order confirmation

**Non-functional**
- **SEO** for listing and product pages (people find products on Google)
- Fast on mid-range phones and slow networks (LCP < 2.5s)
- Prices and stock must be correct at checkout; no double orders/charges
- Arabic RTL + English, accessibility, analytics for conversion

---

## ==== A — ARCHITECTURE ====

```
Next.js (App Router)                                  (17_SSR&Next.js)
 ├── /c/[category]   PLP  → Server Component: fetch products (cached, revalidated)
 │                          + client islands: <Filters> <SortSelect> <AddToCartButton>
 ├── /p/[slug]       PDP  → SSG/ISR + "use cache"; stock/price fetched fresh (dynamic hole)
 ├── /cart                → client: cart state
 └── /checkout            → protected, dynamic, no caching

State:
 - filters/sort/page  → URL search params (shareable, back button)   (21_React/11_Routing/2)
 - cart               → server (source of truth) + client cache; guest cart in localStorage, merged on login
 - catalog data       → server components / React Query
 - checkout form      → react-hook-form + zod                         (21_React/12_Forms)
CDN for pages and images (resized per device)
```

---

## ==== D — DATA MODEL ====

```ts
type Product = {
  id: string; slug: string; name: string; images: Image[];
  price: Money; compareAtPrice?: Money; unit: "kg" | "piece";
  stock: number; categoryIds: string[]; rating?: number;
};
type Money = { amount: number; currency: "EGP" };   // integers (piasters) to avoid float errors
type CartItem = { productId: string; qty: number; priceAtAdd: Money };
type Cart = { id: string; items: CartItem[]; subtotal: Money; deliveryFee: Money; total: Money; updatedAt: string };
```
Totals are **computed on the server** (and shown on the client); the client never decides the price.

---

## ==== I — API ====

```
GET    /api/products?category=fruit&minPrice=10&maxPrice=100&inStock=true&sort=price_asc&page=2
       → { items: Product[], total, page, pageSize, facets: { brands: [{ name, count }] } }
GET    /api/products/:slug
GET    /api/cart            POST /api/cart/items { productId, qty }    PATCH /api/cart/items/:productId { qty }
POST   /api/checkout/quote  → re-validates stock & prices, returns final totals
POST   /api/orders          Idempotency-Key: <uuid>  → { orderId, status, paymentUrl? }
```
- **Offset/page pagination** is fine here (catalog doesn't change every second, users jump to page 3, SEO-friendly URLs) — unlike the feed.
- **Facets** (counts per filter value) come from the server with the results.
- **Idempotency key** on order creation: a double click or a retry after a timeout never creates two orders/charges.

---

## ==== O — DEEP DIVES ====

**1. Rendering & SEO**
- PLP/PDP server-rendered with proper `<title>`, meta description, Open Graph, structured data (JSON-LD Product schema), canonical URLs for filter combinations
- Static/cached product content + fresh price/stock (Partial Prerendering / short revalidation)
- Cart/checkout: client-heavy, no SEO, never cached publicly

**2. Filters & search**
- Filters live in the URL → refresh/share/back button work; debounce price sliders
- Keep showing old results while new ones load (`keepPreviousData` / transitions) — no blank screen
- Mobile: filters in a bottom sheet with "Apply"

**3. Images (usually the biggest LCP cost)**
- CDN resizing + `srcset`/`sizes`, AVIF/WebP, width/height set (no CLS)
- Priority/preload for the first product images (LCP), lazy for the rest
- Low-quality blur placeholder

**4. Cart**
- Optimistic add-to-cart (badge updates instantly), rollback on "out of stock"
- Debounce quantity +/- clicks into one request
- Guest cart in localStorage → merge with the server cart on login
- Sync across tabs (`storage` event / refetch on focus)

**5. Checkout correctness**
- Re-quote before paying (prices/stock may have changed) and show differences clearly
- Disable the "Place order" button while submitting + idempotency key
- Payment redirects (Paymob/Stripe hosted pages) → handle return URL states: success, failed, pending
- Never trust client totals; the server recalculates

**6. Performance budget**
- Code-split checkout and heavy widgets (maps for address picking) — 21_React/7_Performance/3
- Prefetch the PDP on hover/viewport; prefetch checkout when the cart is opened
- Third-party scripts (analytics, chat widgets) loaded with `defer`/after interaction

**7. Accessibility & i18n**
- Product cards as links with clear names, price read correctly ("60 Egyptian pounds per kilo")
- Filters are real checkboxes/radios with labels; results count in a live region
- `Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP" })`, RTL layout with logical properties

**8. Observability & business**
- Track funnel events (view → add to cart → checkout → purchase), errors, Web Vitals per page type
- A/B tests and feature flags without layout shift

---

## ==== GOTCHAS ====
- Filters only in component state → can't share, back button breaks, no SEO.
- Floating-point money (0.1 + 0.2) → store integer minor units.
- Calculating totals/discounts only on the client.
- Double-submit creating two orders (no idempotency / no disabled state).
- Caching cart/checkout responses publicly on a CDN.
- Hero/product images without dimensions or priority → bad LCP/CLS.

---

## ==== QUICK REVIEW ====

**Q: Why SSR/SSG for product pages?**
A: SEO and fast first paint for public pages; product content can be cached/static while price and stock are fetched fresh.

**Q: Where do filters live?**
A: In the URL search params, so results are shareable, bookmarkable and work with the back button.

**Q: How do you prevent duplicate orders?**
A: Disable the button while submitting and send an idempotency key so the server processes retries only once.

**Q: Who calculates the cart total?**
A: The server; the client displays it and re-quotes before payment.

**Q: Offset or cursor pagination for a catalog?**
A: Offset/page is fine (stable data, jump to page N, SEO URLs); cursors suit fast-changing feeds.
