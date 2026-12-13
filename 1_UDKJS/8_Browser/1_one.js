// Run: open 1_one.html in the browser, then open the console (F12)
// 9_Browser part 1 — DOM basics, page loading, forms

/* ============================================================
   1. SELECTING ELEMENTS

   getElementById("id")        -> one element or null. Fastest, id only.
   querySelector("css")        -> FIRST match or null. Any CSS selector.
   querySelectorAll("css")     -> STATIC NodeList (a snapshot).
   getElementsByClassName(..)  -> LIVE HTMLCollection (updates itself).
   getElementsByTagName(..)    -> LIVE HTMLCollection.

   NodeList has forEach. HTMLCollection does NOT -> Array.from(coll)
   or [...coll] first. Neither has map/filter.

   WATCH OUT: "live" means the collection changes when the DOM
   changes. Looping over a live collection while removing items
   skips elements. Use querySelectorAll or copy it to an array first.
   ============================================================ */

console.log("--- 1. selecting ---");
const list = document.getElementById("list");
const live = document.getElementsByClassName("item");
const stat = document.querySelectorAll(".item");
console.log(live.length, stat.length); // 2 2

const c = document.createElement("li");
c.className = "item";
c.textContent = "C";
list.append(c);
console.log(live.length, stat.length); // 3 2  <- live updated, static did not

console.log(typeof stat.forEach, typeof live.forEach); // function undefined
console.log(document.querySelector(".nope")); // null

/* ============================================================
   2. CREATE / INSERT / REMOVE

   document.createElement("li")  -> new element, NOT in the page yet.
   parent.append(a, b, "text")   -> adds at the END. Many nodes + strings.
   parent.prepend(...)           -> adds at the START.
   el.before(x) / el.after(x)    -> sibling insert.
   el.remove()                   -> removes itself.
   el.replaceWith(x)             -> swaps.
   parent.replaceChildren(...)   -> clears and inserts (empty = clear).

   Old API (still asked): appendChild(node) takes ONE node, no strings,
   and RETURNS the node. append returns undefined.

   WATCH OUT: a node can be in ONE place only. Appending an element
   that is already in the DOM MOVES it, it does not copy it.
   Use el.cloneNode(true) to copy (true = with children).
   ============================================================ */

console.log("--- 2. create / insert / remove ---");
const first = list.firstElementChild;   // <li>A</li>
list.append(first);                     // MOVES A to the end
console.log([...list.children].map((li) => li.textContent)); // ['B', 'C', 'A']
list.prepend(first);                    // move it back
console.log([...list.children].map((li) => li.textContent)); // ['A', 'B', 'C']

/* ============================================================
   3. innerHTML vs textContent (XSS)

   innerHTML    -> PARSES the string as HTML. Fast for templates,
                   but user input inside it = XSS.
   textContent  -> sets/reads plain text. Never parsed. SAFE.
   innerText    -> SKIP-ish: like textContent but layout-aware
                   (hides display:none text) and slower (forces layout).

   Setting innerHTML also destroys the old children and their
   listeners, and rebuilds everything.

   WATCH OUT: "<script>" inserted with innerHTML does NOT run,
   but <img src=x onerror="..."> DOES. So "innerHTML is safe because
   scripts don't run" is WRONG.
   Rule: user data -> textContent (or sanitize, e.g. DOMPurify).
   React escapes text by default; dangerouslySetInnerHTML is the
   same risk as innerHTML.
   ============================================================ */

console.log("--- 3. innerHTML vs textContent ---");
const out = document.getElementById("out");
const userInput = `<img src="x" onerror="console.log('XSS ran!')">`;

out.textContent = userInput;
console.log(out.children.length); // 0  <- just text, shown as-is on the page

out.innerHTML = userInput;
console.log(out.children.length); // 1  <- a real <img> was created
// a bit later, when the image fails: XSS ran!
out.textContent = ""; // clear

/* ============================================================
   4. classList, dataset, attributes vs properties

   classList.add / remove / toggle / contains / replace
     toggle("x", bool) -> force on/off with a condition.
   className is the whole string; setting it overwrites all classes.

   dataset: data-user-id="42" -> el.dataset.userId (kebab -> camel).
     Values are ALWAYS strings.

   ATTRIBUTE = what is written in the HTML (initial value).
   PROPERTY  = the live value on the JS object.
   input.value (property) changes when the user types;
   input.getAttribute("value") stays the initial value.
   ============================================================ */

console.log("--- 4. classList / dataset / attributes ---");
const box = document.getElementById("box");
box.classList.add("card", "active");
box.classList.toggle("active");
console.log(box.className); // card
box.classList.toggle("open", 5 > 3);
console.log(box.classList.contains("open")); // true

console.log(box.dataset.userId, typeof box.dataset.userId); // 42 string
box.dataset.lastSeen = "today";
console.log(box.getAttribute("data-last-seen")); // today

const nameInput = document.getElementById("name");
nameInput.value = "typed";
console.log(nameInput.value, nameInput.getAttribute("value")); // typed initial

/* ============================================================
   5. BATCHING INSERTS: DocumentFragment (+ basic reflow idea)

   Every time you change the DOM and then READ layout
   (offsetHeight, getBoundingClientRect, scrollTop...), the browser
   must recalculate layout (reflow). Many small inserts + reads in a
   loop = slow ("layout thrashing").

   Fix 1: build everything off-page, insert ONCE.
     - DocumentFragment: a light container that is not in the page.
       Appending the fragment moves its children in, and the fragment
       becomes empty.
     - or build an array and call parent.append(...nodes) once.
   Fix 2: do all reads first, then all writes.

   (Full rendering pipeline: topic 6.)
   ============================================================ */

console.log("--- 5. DocumentFragment ---");
const frag = document.createDocumentFragment();
for (let i = 1; i <= 3; i++) {
  const li = document.createElement("li");
  li.textContent = `new ${i}`;
  frag.append(li);
}
list.append(frag);                    // ONE insertion
console.log(list.children.length);    // 6
console.log(frag.childNodes.length);  // 0  <- fragment empties itself

// Bad (read inside a write loop):
//   for (...) { el.style.width = box.offsetWidth + 10 + "px"; }
// Good:
//   const w = box.offsetWidth;          // read once
//   for (...) { el.style.width = w + 10 + "px"; }

/* ============================================================
   6. PAGE LOADING: <script> vs defer vs async, DOMContentLoaded vs load

   <script src>        -> STOPS HTML parsing, downloads, runs, then
                          parsing continues. In <head> the body does
                          not exist yet (see the head script: false).
   <script defer>      -> downloads in PARALLEL, runs AFTER parsing
                          finishes, IN ORDER, before DOMContentLoaded.
                          Best default for your app scripts.
   <script async>      -> downloads in parallel, runs AS SOON AS it is
                          downloaded (pauses parsing then), ANY order.
                          Good for independent scripts (analytics).
   type="module"       -> deferred by default.

   DOMContentLoaded -> HTML parsed + DOM built + defer scripts ran.
                       Does NOT wait for images.
   load (window)    -> everything loaded: images, CSS, iframes.

   WATCH OUT: async scripts must not depend on each other or on the
   DOM being ready. Old trick "script at the end of body" works too,
   but defer in <head> starts the download earlier.
   ============================================================ */

console.log("--- 6. loading ---");
console.log(document.readyState); // interactive  <- defer runs after parsing, before DOMContentLoaded

document.addEventListener("DOMContentLoaded", () => {
  console.log("DOMContentLoaded"); // DOMContentLoaded  (after all logs of this file)
});
window.addEventListener("load", () => {
  console.log("load", document.readyState); // load complete  (last)
});

/* ============================================================
   7. FORMS: submit + preventDefault, FormData, input vs change

   Listen to "submit" on the <form>, NOT "click" on the button:
   submit also fires on Enter and runs HTML validation (required,
   type="email").
   e.preventDefault() stops the page reload / navigation.

   new FormData(form) reads all fields that have a NAME attribute.
   Object.fromEntries(fd) -> plain object.
     - all values are STRINGS (age -> "25")
     - unchecked checkboxes are MISSING; checked ones -> "on"
     - many values with one name -> fd.getAll(name)

   input  -> fires on EVERY change while typing.
   change -> fires when the value is COMMITTED: text inputs on blur,
             checkbox / select / radio immediately.

   WATCH OUT:
   - a <button> inside a <form> is type="submit" by default. Use
     type="button" for buttons that must not submit.
   - form.submit() does NOT fire the submit event and skips
     validation. form.requestSubmit() fires it like a real click.
   - fields without name are ignored by FormData.
   ============================================================ */

console.log("--- 7. forms ---");
const form = document.getElementById("signup");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  console.log(data); // {email: 'a@b.com', age: '25', plan: 'free', news: 'on'}
});
form.requestSubmit(); // triggers the listener above, no reload

nameInput.addEventListener("input", (e) => console.log("input:", e.target.value));
nameInput.addEventListener("change", (e) => console.log("change:", e.target.value));
// Try it: type "ab" in the text box, then click outside.
// input: typeda
// input: typedab
// change: typedab
