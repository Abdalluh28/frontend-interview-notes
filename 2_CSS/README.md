# HTML, CSS & Browser — My Reference

Same idea as `21_React` and `16_UDKJS`: one folder per topic, files `1_one`, `2_two`, ...
Every file is an **HTML page**: open it in a browser to see and try the live demos,
and read its source next to it for the notes.

## How a file is written
1. Header comment: what the page covers + MDN / web.dev links
2. `====` comment blocks with a CAPS title -> the concept and **why** it works that way
3. Live demos on the page (the CSS for each demo is in the page's `<style>`)
4. `GOTCHAS` -> common mistakes
5. `QUICK REVIEW` -> short questions & answers to check yourself

## How to open the pages
- Double-click any `.html` file, or
- VS Code: install **Live Server**, right-click a file > *Open with Live Server* (auto-reloads on save).
- Use DevTools (F12): *Elements > Styles / Computed* to see which rule wins and the box model.

All pages share `_shared/demo.css` (only the look of the notes pages, not part of any lesson).

## Contents
| Folder | Topics |
|---|---|
| 1_HTML | 1: document structure, `<head>`, semantic elements, headings · 2: links, images (alt, srcset, lazy), lists, tables · 3: forms, labels, input types, validation, buttons · 4: accessibility: keyboard, focus, ARIA, live regions, contrast |
| 2_CSS_Basics | 1: selectors, cascade, specificity, `:is/:where/:has`, layers, inheritance · 2: box model, margin collapsing, display, units, colors · 3: typography, link states, lists, backgrounds, object-fit |
| 3_Layout | 1: positioning, containing block, z-index & stacking contexts, floats · 2: Flexbox · 3: Grid (auto-fit/fill, areas, subgrid), Grid vs Flexbox, columns · 4: centering techniques |
| 4_Responsive | 1: mobile-first, media queries, breakpoints, clamp/min/max, container queries, user preferences |
| 5_Modern_CSS | 1: pseudo-elements, custom properties & theming, functions, nesting · 2: transforms, transitions, animations, performance, reduced motion, logical properties (RTL) · 3: styling approaches: BEM, CSS Modules, SASS, Tailwind, Bootstrap, shadcn/ui, CSS-in-JS |
| 6_Browser | 1: rendering (critical path, defer/async, reflow/repaint/composite, layout thrashing, Web Vitals) · 2: events (capture/bubble, delegation) · 3: storage, cookies, same-origin, CORS, XSS/CSRF |

`_original/` keeps the first version of the CSS notes (`notes1.js` ... `notes7.js`), now merged and corrected inside the pages above.
