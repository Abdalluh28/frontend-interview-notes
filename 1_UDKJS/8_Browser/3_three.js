// Run: open 3_three.html in the browser (cookie part: via Live Server), console F12
// 9_Browser part 3 — localStorage vs sessionStorage vs cookies, memory leaks

/* ============================================================
   1. localStorage vs sessionStorage vs cookies

                   localStorage      sessionStorage       cookies
   size            ~5 MB / origin    ~5 MB / origin       ~4 KB EACH cookie
   lifetime        until cleared     until the TAB        until expires /
                   (by code/user)    closes (survives     max-age; none set =
                                     reload)              "session cookie"
   shared?         all tabs, same    ONE tab only         all tabs, same
                   origin                                 domain/path
   sent to server  NO                NO                   YES, on EVERY request
                                                          to that domain
   read by JS      yes               yes                  yes, unless HttpOnly
   API             sync, strings     sync, strings        document.cookie string

   Origin = protocol + host + port. http://a.com and https://a.com
   have DIFFERENT storage.

   Cookie flags (set by the server with Set-Cookie):
   - HttpOnly -> JS can't read it (document.cookie hides it).
                 Protects the session from XSS stealing it.
   - Secure   -> sent only over HTTPS.
   - SameSite -> Strict / Lax / None: controls sending the cookie on
                 cross-site requests. Main CSRF protection.
                 Lax is the default in modern browsers.
                 None requires Secure.
   - Expires / Max-Age, Domain, Path.

   What NOT to store in localStorage / sessionStorage:
   - auth tokens if you can avoid it (any XSS can read them),
     passwords, card data, personal data.
   Common safe answer: session/refresh token in an HttpOnly + Secure +
   SameSite cookie; localStorage for UI prefs (theme, language,
   drafts, cart for guests).

   WATCH OUT:
   - storage only holds STRINGS. Numbers come back as strings,
     objects become "[object Object]". Use JSON.stringify / JSON.parse.
   - getItem of a missing key -> null (not undefined).
   - JSON.parse of bad data throws -> wrap in try/catch.
   - it is synchronous: big reads/writes block the main thread.
   - the "storage" event fires in OTHER tabs, not the tab that wrote.
   - "cookies are more secure than localStorage" is only true WITH
     HttpOnly. A normal JS-readable cookie is just as exposed to XSS,
     and cookies add CSRF risk because they are sent automatically.
   ============================================================ */

console.log("--- 1. localStorage ---");
localStorage.setItem("theme", "dark");
console.log(localStorage.getItem("theme"));   // dark
console.log(localStorage.getItem("missing")); // null

localStorage.setItem("count", 5);
console.log(typeof localStorage.getItem("count")); // string

localStorage.setItem("user", { name: "Sara" });
console.log(localStorage.getItem("user")); // [object Object]

localStorage.setItem("user", JSON.stringify({ name: "Sara" }));
console.log(JSON.parse(localStorage.getItem("user")).name); // Sara

function readJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback; // bad JSON in storage
  }
}
localStorage.setItem("broken", "{oops");
console.log(readJSON("broken", [])); // []

localStorage.removeItem("count");
console.log(localStorage.getItem("count")); // null
["theme", "user", "broken"].forEach((k) => localStorage.removeItem(k)); // clean up the demo keys
// localStorage.clear() would wipe EVERYTHING for this origin (other apps' keys too on file://)

console.log("--- sessionStorage ---");
sessionStorage.setItem("step", "2");
console.log(sessionStorage.getItem("step")); // 2
// reload the page -> still 2. Close the tab -> gone.
// Open the same page in a NEW tab -> null (each tab has its own).

window.addEventListener("storage", (e) => {
  // open this page in 2 tabs, change localStorage in one -> logs in the OTHER
  console.log("storage event:", e.key, e.oldValue, "->", e.newValue);
});

console.log("--- cookies (needs http://, not file://) ---");
document.cookie = "lang=en; max-age=3600; path=/";
document.cookie = "seen=1; path=/";
console.log(document.cookie); // lang=en; seen=1  <- ONE string with all readable cookies
// Assigning document.cookie adds/updates ONE cookie, it does not replace all.
document.cookie = "seen=; max-age=0; path=/"; // delete = expire it
console.log(document.cookie); // lang=en

/* ============================================================
   2. MEMORY LEAKS (brief)

   A leak = memory that is no longer needed but is still REACHABLE,
   so the garbage collector can't free it. The page gets slower and
   heavier over time (SPAs never reload, so it adds up).

   Common causes and fixes:
   1) Listeners on long-lived targets (window, document) added by a
      component that is gone.
      Fix: removeEventListener with the same function reference,
      or { signal } + AbortController.abort().
   2) Timers: setInterval keeps running and keeps its callback (and
      everything the callback closes over) alive.
      Fix: clearInterval / clearTimeout.
   3) Closures that hold big data longer than needed.
      Fix: don't capture what you don't need; set to null when done.
   4) Detached DOM nodes: an element removed from the page but still
      referenced from a JS variable / array / Map -> it (and its
      whole subtree) stays in memory.
      Fix: drop the reference (or use a WeakMap for element -> data).
   5) Accidental globals (assigning to an undeclared variable in
      sloppy mode) live forever.

   React link: this is exactly what the useEffect CLEANUP is for.
     useEffect(() => {
       const id = setInterval(tick, 1000);
       window.addEventListener("resize", onResize);
       return () => {                       // runs on unmount / before re-run
         clearInterval(id);
         window.removeEventListener("resize", onResize);
       };
     }, []);
   Same for subscriptions, sockets, and aborting fetch.

   WATCH OUT:
   - removing an element with el.remove() does NOT leak by itself:
     if nothing else references it, its own listeners are collected
     with it. The leak is the EXTRA reference you kept.
   - how to find leaks: DevTools > Memory > heap snapshot, compare
     before/after, search "Detached".
   ============================================================ */

console.log("--- 2. memory leaks ---");
const root = document.getElementById("widget-root");

function mountWidget() {
  const el = document.createElement("p");
  root.append(el);

  const controller = new AbortController();
  const onResize = () => { el.textContent = `width: ${window.innerWidth}`; };
  window.addEventListener("resize", onResize, { signal: controller.signal });
  onResize();

  let ticks = 0;
  const id = setInterval(() => { ticks++; }, 1000);

  // return a cleanup function, like useEffect
  return function unmount() {
    controller.abort();   // removes every listener added with this signal
    clearInterval(id);
    el.remove();
    console.log("unmounted, ticks:", ticks);
  };
}

const unmount = mountWidget();
console.log(root.children.length); // 1
setTimeout(() => {
  unmount();                         // (after ~2.5s) unmounted, ticks: 2
  console.log(root.children.length); // 0
}, 2500);

// LEAK example (don't do this):
//   const cache = [];
//   function show() { const el = make(); root.append(el); cache.push(el); }
//   function hide() { root.replaceChildren(); }   // nodes leave the page...
//   ...but cache still holds them -> detached DOM nodes, never freed.
