// Run: open 2_two.html in the browser, then open the console (F12)
// 9_Browser part 2 — event phases, stopPropagation vs preventDefault, delegation
// el.click() below fires a real click event, so the file runs by itself.

/* ============================================================
   1. addEventListener BASICS

   el.addEventListener(type, handler, options)
     options: { capture: true } | { once: true } | { passive: true }
              | { signal } (remove with an AbortController, see part 3)
   el.removeEventListener(type, SAME handler, same capture flag)

   Inside a REGULAR function handler: this === e.currentTarget.
   Inside an ARROW handler: this is the outer this (not the element).

   WATCH OUT:
   - removeEventListener with a new arrow function does nothing:
       el.addEventListener("click", () => f());
       el.removeEventListener("click", () => f()); // different function
     Keep a reference: const h = () => f(); add(h) ... remove(h).
   - onclick = fn allows ONE handler (the next assignment replaces it).
     addEventListener allows many.
   ============================================================ */

console.log("--- 1. basics ---");
const btn = document.getElementById("btn");

btn.addEventListener("click", function () {
  console.log("regular this:", this.id); // logged on the first click only (see section 2)
}, { once: true });                       // runs only on the first click

/* ============================================================
   2. EVENT PHASES: capturing -> target -> bubbling

   1) CAPTURE: from window DOWN to the target's parent.
   2) TARGET:  on the clicked element.
   3) BUBBLE:  from the target UP to window.

   Listeners are BUBBLE by default. { capture: true } (or true as the
   3rd argument) makes them run on the way down.

   e.target        -> the element that was actually clicked (deepest).
   e.currentTarget -> the element whose listener is running now.

   Most events bubble. Some DON'T: focus / blur (use focusin /
   focusout), mouseenter / mouseleave, load, scroll on elements.
   ============================================================ */

console.log("--- 2. phases ---");
const outer = document.getElementById("outer");
const middle = document.getElementById("middle");
let stopAtMiddle = false;

outer.addEventListener("click", () => console.log("outer CAPTURE"), { capture: true });
outer.addEventListener("click", (e) => {
  console.log("outer bubble | target:", e.target.id, "| currentTarget:", e.currentTarget.id);
});
middle.addEventListener("click", (e) => {
  console.log("middle bubble");
  if (stopAtMiddle) e.stopPropagation();
});
btn.addEventListener("click", () => console.log("btn (target)"));

btn.click();
// outer CAPTURE         <- capture on the ancestor runs first
// regular this: btn     <- on the target, listeners run in the order they were added
// btn (target)
// middle bubble
// outer bubble | target: btn | currentTarget: outer

/* ============================================================
   3. stopPropagation vs preventDefault

   e.stopPropagation() -> stops the event from travelling further
                          (no more parents / children get it).
                          Does NOT cancel the browser's default action.
   e.preventDefault()  -> cancels the DEFAULT ACTION (link navigation,
                          form submit, checkbox toggle, context menu).
                          Does NOT stop propagation.
   They are independent. Use both if you need both.

   e.stopImmediatePropagation() -> also stops OTHER listeners on the
                          same element. (SKIP unless asked.)

   WATCH OUT:
   - stopPropagation in a bubble listener can't undo capture
     listeners: they already ran.
   - stopPropagation breaks delegation and "click outside to close"
     logic higher up. Avoid it unless you really need it.
   - { passive: true } listeners can't call preventDefault
     (used for scroll / touch performance).
   ============================================================ */

console.log("--- 3. stopPropagation vs preventDefault ---");
stopAtMiddle = true;
btn.click();
// outer CAPTURE        <- capture already ran
// btn (target)
// middle bubble        <- stops here, no "outer bubble"
stopAtMiddle = false;

const link = document.getElementById("link");
link.addEventListener("click", (e) => {
  e.preventDefault();                      // no navigation
  console.log("link clicked, navigation cancelled");
});
document.addEventListener("click", (e) => {
  if (e.target === link) console.log("document still got it, defaultPrevented:", e.defaultPrevented);
});
link.click();
// link clicked, navigation cancelled
// document still got it, defaultPrevented: true

/* ============================================================
   4. EVENT DELEGATION

   Instead of one listener per child, put ONE listener on a common
   parent and use bubbling to find which child was clicked.

   Why:
   - fewer listeners (1 instead of 1000 rows) -> less memory
   - works for children added LATER (no need to re-attach)
   - easier cleanup (remove one listener)

   How:
   1) listener on the parent
   2) const item = e.target.closest("selector")
      closest() checks the element ITSELF, then its parents, and
      returns the first match or null.
   3) if (!item || !parent.contains(item)) return;
   4) read item.dataset to decide what to do.

   WATCH OUT:
   - e.target can be a CHILD of the element you care about
     (a <span> or <svg> inside the button). Checking
     e.target.matches("button") fails there. Use closest().
   - inside delegation, e.currentTarget is the PARENT, not the item.
   - e.currentTarget is null after the handler returns
     (e.g. inside setTimeout or after await). Save it in a variable.
   - non-bubbling events (focus, mouseenter) can't be delegated;
     use focusin / mouseover instead.
   ============================================================ */

console.log("--- 4. delegation ---");
const menu = document.getElementById("menu");

menu.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-action]");
  if (!button || !menu.contains(button)) return;
  console.log("target:", e.target.tagName, "| action:", button.dataset.action, "| currentTarget:", e.currentTarget.id);
});

menu.querySelector("[data-action=edit] span").click();
// target: SPAN | action: edit | currentTarget: menu

// add a new item LATER: no new listener needed
const li = document.createElement("li");
li.innerHTML = `<button type="button" data-action="share"><span>Share</span></button>`; // static markup, no user data -> ok
menu.append(li);
li.querySelector("span").click();
// target: SPAN | action: share | currentTarget: menu

menu.click(); // click on the ul itself, no button -> closest returns null -> nothing logged
