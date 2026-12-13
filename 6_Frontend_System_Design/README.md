# Frontend System Design — My Reference

How to answer "Design X" questions: a framework plus worked case studies.
Same idea as the other folders (`====` sections, `GOTCHAS`, `QUICK REVIEW`), written as Markdown
because it's mostly design, diagrams and trade-offs. Open in VS Code with **Ctrl+Shift+V** (Markdown preview).

| File | Topic |
|---|---|
| 1_one.md | what the interview is, the RADIO framework (Requirements, Architecture, Data model, Interface, Optimizations), questions to ask, the optimization checklist |
| 2_two.md | Autocomplete / typeahead: debounce, cancellation, race conditions, caching, combobox accessibility |
| 3_three.md | News feed: cursor pagination, infinite scroll, virtualization, new-posts banner, optimistic likes, media |
| 4_four.md | Chat app: WebSocket events, optimistic sending with an outbox, reconnection, ordering and dedupe, scroll handling |
| 5_five.md | E-commerce listing, cart & checkout: SSR/SEO, filters in the URL, images, cart sync, idempotent orders, money as integers |

**How to practice:** pick a case, close the file, set a 45-minute timer and answer out loud
following RADIO (draw boxes on paper). Then compare with the file.
More practice prompts: image carousel, data table with sorting/filtering, Google Docs-like editor,
Kanban board, notifications center, video player, restaurant POS / kitchen display (KDS).

Builds on: `21_React` (state, React Query, performance, routing, forms), `22_HTTP_Networking`
(REST, caching, auth, real-time), `15_CSS` (accessibility, rendering), `24_Build_Tools` (code splitting).
