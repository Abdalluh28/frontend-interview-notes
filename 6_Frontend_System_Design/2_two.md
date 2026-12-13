# 23_Frontend_System_Design 2 — Design an Autocomplete / Typeahead search

Like the search box of Google, Amazon, or a product search in a quick-commerce app.
Docs: [WAI-ARIA combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) · [GreatFrontEnd autocomplete](https://www.greatfrontend.com/questions/system-design/autocomplete)

---

## ==== R — REQUIREMENTS ====

**Functional**
- As the user types, show up to ~10 suggestions (products, categories, recent searches)
- Highlight the matched part, select with mouse or keyboard, Enter goes to the result/search page
- Show recent searches when the input is focused and empty

**Non-functional**
- Fast: suggestions within ~100-200ms of a pause in typing
- Don't hammer the server on every keystroke
- Works on mobile; fully keyboard and screen-reader accessible
- Generic component: reusable for different data sources

---

## ==== A — ARCHITECTURE ====

```
<Autocomplete>                      (combobox: owns input value, open state, highlighted index)
 ├── <SearchInput>                  role="combobox", aria-expanded, aria-activedescendant
 └── <SuggestionsPopup>             role="listbox" (rendered in a portal/popover)
       └── <SuggestionItem>×N       role="option", highlighted match

useSuggestions(query)  ── debounce ──▶ cache check ──▶ fetch (cancel previous) ──▶ results
```

Controller logic in a hook: `useAutocomplete({ fetchSuggestions, minChars, debounceMs })`
so the UI component stays generic (render prop or `renderItem` for custom rows — 21_React/8).

---

## ==== D — DATA MODEL ====

```ts
type Suggestion = { id: string; type: "product" | "category" | "recent"; label: string; url: string; imageUrl?: string };
// client state: query (string), isOpen, highlightedIndex
// cache: Map<normalizedQuery, Suggestion[]>  (+ timestamp for expiry)
// recent searches: localStorage (last 5-10)
```

---

## ==== I — API ====

```
GET /api/suggest?q=man&limit=10
→ 200 { query: "man", items: Suggestion[] }
```
- Server-side does the ranking (popularity, prefix match, typo tolerance); the client only displays.
- Response cacheable for a short time (`Cache-Control: public, max-age=60`) → CDN can serve popular prefixes.
- Return the `query` in the response so the client can ignore stale responses.

---

## ==== O — DEEP DIVES ====

**1. Don't send a request per keystroke**
- **Debounce** 200-300ms (21_React/7_Performance/3) and a **minimum length** (2+ chars)
- **Cancel** the previous request with `AbortController` when a new one starts

**2. Race conditions** (the classic bug: "man" answers after "mango" → wrong list)
- Abort old requests, and/or keep only the response whose `query` matches the current input (21_React/4_Effects/2)

**3. Client cache**
- Cache results per normalized query (`trim().toLowerCase()`): backspacing from "mango" to "man" is instant
- Limit its size (LRU, e.g. 50 entries) and age (expire after a few minutes)
- Optionally **filter locally**: if "man" returned all matches, "mang" can be filtered from it without a request
- React Query does most of this: `useQuery({ queryKey: ["suggest", q], enabled: q.length >= 2, staleTime: 60_000, placeholderData: keepPreviousData })`

**4. Accessibility (combobox pattern)**
- Input: `role="combobox"`, `aria-expanded`, `aria-controls="listbox-id"`, `aria-autocomplete="list"`, `aria-activedescendant` = id of the highlighted option (focus stays in the input)
- Keyboard: ↓/↑ move, Enter selects, Esc closes, Tab leaves
- Live region: "8 suggestions available"
- Highlight the match with `<mark>` and use `textContent` (no innerHTML → no XSS)

**5. UX details**
- Keep the previous list while loading (no flicker); spinner inside the input
- Empty state ("No results for 'xyz'"), error state (quiet, don't block typing)
- Close on outside click/blur, but let the click on an item register first (`mousedown` / `pointerdown`)
- Mobile: full-screen search overlay, `inputmode="search"`, `enterkeyhint="search"`, big touch rows
- Arabic: normalize (أ/إ/ا), RTL layout

**6. Performance**
- Popup rendered only when open; few items (no virtualization needed for 10)
- Images lazy loaded, small thumbnails
- Prefetch the result page on highlight/hover

---

## ==== GOTCHAS ====
- Request per keystroke + no cancellation → wrong results and server load.
- Moving DOM focus into the list breaks typing; use `aria-activedescendant`.
- Closing on `blur` before the item's `click` fires → clicks "don't work".
- Caching by raw input (`"Man "` vs `"man"`) → cache misses.
- Rendering suggestions with innerHTML for highlighting → XSS.

---

## ==== QUICK REVIEW ====

**Q: How do you avoid too many requests in an autocomplete?**
A: Debounce input, require a minimum length, cancel in-flight requests, cache results per normalized query, and let the CDN cache popular queries.

**Q: How do you prevent stale results from showing?**
A: Abort the previous request (AbortController) and/or ignore responses whose query doesn't match the current input.

**Q: What makes an autocomplete accessible?**
A: The ARIA combobox pattern: combobox/listbox/option roles, aria-expanded/controls/activedescendant, full keyboard support, and a live region announcing the result count.

**Q: Where does ranking happen?**
A: On the server; the client displays results and may filter cached results locally.
