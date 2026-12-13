// 9_Browser — interview questions + answers (JS in the browser)
// Read-only review file: browser snippets, not meant for node.

/* ============================================================
   QUESTION 1 — event phases, stopPropagation, preventDefault

   <div id="outer">
     <a id="link" href="/home"><span id="label">Home</span></a>
   </div>

   const outer = document.getElementById("outer");
   const link = document.getElementById("link");

   outer.addEventListener("click", () => console.log("A"), true);
   outer.addEventListener("click", (e) => console.log("B", e.target.id, e.currentTarget.id));
   link.addEventListener("click", (e) => { console.log("C"); e.preventDefault(); });
   link.addEventListener("click", (e) => { console.log("D", e.defaultPrevented); e.stopPropagation(); });
   document.addEventListener("click", () => console.log("E"));

   The user clicks the word "Home".
   1. What is logged, in order?
   2. Does the page navigate to /home?
   3. Reason for each log and for each listener that does not log.

   FOLLOW-UP: remove the e.stopPropagation() line. Full output? Navigation?
   ============================================================ */

/* ANSWER 1  (score 7/10, follow-up 4/10)
   1. A
      C
      D true
   2. No navigation.
   3. - A: capture listener on an ANCESTOR -> runs first, on the way down.
      - C: target is the <span>; the event bubbles to <a>, its listeners
           run in the order added. preventDefault cancels navigation.
      - D: same element, next listener. defaultPrevented is already true.
           stopPropagation stops the bubble at <a>.
      - B and E: never run, bubbling stopped before outer / document.

   FOLLOW-UP:
      A
      C
      D true
      B label outer
      E
      Bubbling order: target -> link (C, D) -> outer (B) -> document (E).
      target stays "label" (deepest clicked element) the whole way;
      currentTarget = element whose listener is running NOW = outer.
      Still no navigation: preventDefault anywhere during dispatch cancels it.

   WATCH OUT:
   - Your mistakes: put B before the link's listeners; said currentTarget
     was "link". Parent bubble listeners run AFTER the child's.
   - preventDefault and stopPropagation are independent.
   - stopPropagation can't undo capture listeners, they already ran.
   - It is an <a> link: name elements correctly when you explain.
*/

/* ============================================================
   QUESTION 2 — event delegation (cart)

   <ul id="cart">
     <li data-id="1">Shoes
       <button class="remove"><svg class="icon">...</svg> Remove</button>
     </li>
     <li data-id="2">Watch
       <button class="remove"><svg class="icon">...</svg> Remove</button>
     </li>
   </ul>

   cart.addEventListener("click", (e) => {
     if (e.target.classList.contains("remove")) {
       const id = e.currentTarget.dataset.id;
       removeItem(id);
     }
   });

   1. Why one listener on <ul> instead of one per button? 2 reasons.
   2. Find the 2 bugs: what the user does, what happens, why.
   3. Write the fixed handler.

   FOLLOW-UP: add + and - quantity buttons per row. Handle remove,
   increment, decrement with the SAME single listener (changeQty(id, delta)).
   ============================================================ */

/* ANSWER 2  (score 4/10, follow-up 8/10)
   1. - fewer listeners -> less memory
      - works for rows added LATER, no re-attaching
      - one listener to clean up
   2. Bug 1: user clicks the button text -> currentTarget is the <ul>,
             which has no data-id -> id is undefined -> nothing removed.
      Bug 2: user clicks the svg icon -> e.target is the <svg>/<path>,
             not the button -> classList check fails -> nothing happens.
   3. cart.addEventListener("click", (e) => {
        const button = e.target.closest(".remove");
        if (!button || !cart.contains(button)) return;
        const id = button.closest("li").dataset.id;
        removeItem(id);
      });

   FOLLOW-UP: same data-action attribute on every action button.
      <button type="button" data-action="increment">+</button>

      const actions = {
        remove: (id) => removeItem(id),
        increment: (id) => changeQty(id, 1),
        decrement: (id) => changeQty(id, -1),
      };
      cart.addEventListener("click", (e) => {
        const button = e.target.closest("[data-action]");
        if (!button || !cart.contains(button)) return;
        const id = button.closest("li").dataset.id;
        actions[button.dataset.action]?.(id);
      });

   WATCH OUT:
   - Your fix used closest("li[data-id]") -> clicking the item NAME deleted
     it. Find the CLICKABLE thing first (the button), then walk up for data.
   - Never read row data from e.currentTarget in delegation (it's the parent).
   - delta is a NUMBER (1 / -1), not "+" / "-".
   - buttons that must not submit: type="button".
*/

/* ============================================================
   QUESTION 3 — localStorage vs sessionStorage vs cookies

   E-commerce site. Pick storage + one reason (+ flags for cookies):
   1. The login session (auth token).
   2. Dark/light theme.
   3. Multi-step checkout progress; a second tab must start fresh.
   4. Guest cart that must still be there next week.
   Teammate: "Put the JWT in localStorage, same as a cookie, cookies are
   sent everywhere anyway." Right?

   FOLLOW-UP: the token is in an HttpOnly cookie, sent automatically.
   Which attack does this allow, how does it work, 2 defences.
   ============================================================ */

/* ANSWER 3  (score 7/10, follow-up skipped)
   1. Cookie: HttpOnly + Secure + SameSite=Lax/Strict. JS can't read it,
      so XSS can't steal it; HTTPS only; not sent cross-site.
   2. localStorage: not sensitive, persists, shared across tabs.
   3. sessionStorage: scoped to ONE tab, survives reload; a new tab gets
      its own empty storage.
   4. localStorage: persists; the server doesn't need it on every request;
      can be bigger than a cookie's ~4 KB.
   Teammate is wrong: localStorage is readable by any JS on the page ->
   one XSS (or a compromised third-party script) leaks the token.
   HttpOnly cookie can't be read by JS. Cookies add CSRF risk instead
   (sent automatically), handled by SameSite / CSRF token. Trade-off, but
   HttpOnly + Secure + SameSite is the safer default for auth.

   FOLLOW-UP:
   - CSRF. User is logged in, visits evil.com, which sends a request to
     your site (e.g. a hidden form POST); the browser attaches the cookie,
     the server thinks the user did it.
   - Defences: SameSite=Lax/Strict; CSRF token (header/form field that
     evil.com can't read); check Origin/Referer; never change state on GET.

   WATCH OUT:
   - "can be viewed in the browser" is not the reason (cookies show in
     DevTools too). The reason is XSS = JS can read storage.
   - SameSite is about CROSS-SITE requests, not "same domain only"
     (Domain/Path do that).
   - HttpOnly protects from XSS STEALING the token; it does nothing
     against CSRF. Different attacks, different defences.
   - storage holds strings only; getItem of a missing key -> null.
*/

/* ============================================================
   QUESTION 4 — page loading (async / defer / normal)

   <head>
     <script src="a.js" async></script>    // console.log("a")
     <script src="b.js" defer></script>    // console.log("b", document.querySelectorAll("li").length)
     <script src="c.js"></script>          // console.log("c", document.getElementById("list"))
   </head>
   <body>
     <ul id="list"><li>1</li><li>2</li></ul>
     <script>
       document.addEventListener("DOMContentLoaded", () => console.log("DCL"));
       window.addEventListener("load", () => console.log("load"));
     </script>
   </body>

   1. What do c.js and b.js log? Why?
   2. Fixed order of c, b, DCL, load?
   3. Where can "a" appear? Fixed?
   4. Which tag for the main app bundle, which for analytics? Why?
   ============================================================ */

/* ANSWER 4  (skipped)
   1. c null   -> normal script blocks parsing; in <head> the <ul> doesn't
                  exist yet.
      b 2      -> defer runs after the whole HTML is parsed.
   2. c -> b -> DCL -> load
   3. Not fixed. async runs as soon as it's downloaded: before c, between
      c and b, around DCL... but always before load.
   4. Main bundle: defer (or type="module", deferred by default):
      parallel download, runs in order, DOM ready.
      Analytics: async: independent, needs nothing, shouldn't wait.

   WATCH OUT:
   - defer runs BEFORE DOMContentLoaded (DCL waits for deferred scripts).
   - async scripts run in ANY order: never make them depend on each other.
*/

/* ============================================================
   QUESTION 5 — vanilla DOM coding: FAQ accordion

   <div id="faq"></div>
   const faqs = [{ id: 1, q: "...", a: "..." }, ...]  // from an API, UNTRUSTED

   - render all items: clickable question + hidden answer
   - clicking a question toggles it; only ONE open at a time
   - ONE event listener
   - XSS-safe and accessible (keyboard + screen reader)
   Approach first, then code.

   FOLLOW-UP: why <button> instead of <div>/<span> + click? 3 things for free.
   ============================================================ */

/* ANSWER 5  (score 6/10, follow-up skipped)
   Approach:
   1. Each item = <button> (question) + hidden panel (answer); textContent;
      fragment, one insert.
   2. aria-controls links button -> panel; aria-expanded = the open state
      (one source of truth).
   3. One listener on #faq, closest(".faq-q"); close the open one; open the
      clicked one if it was closed.
   4. O(n) render, O(n) per click.

   const faq = document.getElementById("faq");

   function render(items) {
     const frag = document.createDocumentFragment();
     for (const { id, q, a } of items) {
       const btn = document.createElement("button");
       btn.type = "button";
       btn.className = "faq-q";
       btn.textContent = q;
       btn.setAttribute("aria-expanded", "false");
       btn.setAttribute("aria-controls", `faq-a-${id}`);

       const panel = document.createElement("div");
       panel.id = `faq-a-${id}`;
       panel.hidden = true;
       panel.textContent = a;

       const item = document.createElement("div");
       item.append(btn, panel);
       frag.append(item);
     }
     faq.replaceChildren(frag);
   }

   faq.addEventListener("click", (e) => {
     const btn = e.target.closest(".faq-q");
     if (!btn || !faq.contains(btn)) return;
     const willOpen = btn.getAttribute("aria-expanded") === "false";

     faq.querySelectorAll(".faq-q[aria-expanded='true']").forEach((open) => {
       open.setAttribute("aria-expanded", "false");
       document.getElementById(open.getAttribute("aria-controls")).hidden = true;
     });

     if (willOpen) {
       btn.setAttribute("aria-expanded", "true");
       document.getElementById(btn.getAttribute("aria-controls")).hidden = false;
     }
   });

   render(faqs);

   If items are added later: the delegated listener keeps working, just
   call render() again.

   FOLLOW-UP: <button> gives for free:
   1. focusable with Tab (no tabindex)
   2. Enter / Space fire "click" -> one listener for mouse + keyboard
   3. announced as a button; with aria-expanded, "expanded/collapsed"
   (+ disabled support, focus ring)

   WATCH OUT:
   - Your version: toggle("hidden", false) always OPENS -> could not close.
   - closest("[data-id]") matched the whole item -> clicking the ANSWER
     also triggered. Same mistake as question 2.
   - spans: not focusable, no keyboard, no state for screen readers.
   - localStorage was not asked for: extra code = extra time + bugs.
   - Give the approach BEFORE coding.
*/

/* ============================================================
   DSA — Longest Substring Without Repeating Characters (LC 3, sliding window)

   "abcabcbb" -> 3, "bbbbb" -> 1, "pwwkew" -> 3, "" -> 0
   Brute force + complexity, better approach + complexity, code, trace "abba".
   ============================================================ */

/* ANSWER DSA  (score 7/10: code correct, skipped brute force,
               complexity and the trace)
   Brute force: check every substring for duplicates -> O(n^2) with a Set
   (O(n^3) naive).
   Sliding window: left..right = current window with no repeats.
   Map char -> last index. On a repeat, jump left to lastIndex + 1, but
   never move it BACKWARDS (Math.max). O(n) time, O(k) space
   (k = distinct chars).

   const lengthOfLongestSubstring = (s) => {
     const last = new Map();
     let left = 0, best = 0;
     for (let right = 0; right < s.length; right++) {
       if (last.has(s[right])) left = Math.max(left, last.get(s[right]) + 1);
       last.set(s[right], right);
       best = Math.max(best, right - left + 1);
     }
     return best;
   };

   Trace "abba":
   r=0 a: left 0, best 1
   r=1 b: left 0, best 2
   r=2 b: seen at 1 -> left 2, best 2
   r=3 a: seen at 0 -> max(2, 1) = 2 (WITHOUT max, left = 1 -> "bba", wrong)
          window "ba", best 2
   Result: 2

   WATCH OUT:
   - Math.max on left is the whole trick ("abba").
   - map.delete is not needed; old indexes are ignored by Math.max.
   - Say the complexity and trace edge cases even if the code is right.
*/
