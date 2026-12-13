// Try it: paste a component into 0_playground/src/App.jsx
// 10_Errors&Suspense&Portals 3 — Portals (modals, tooltips, toasts)
// Docs: https://react.dev/reference/react-dom/createPortal

import { createContext, useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";

/* ============================================================
   WHY PORTALS

   A modal rendered deep inside the tree lives inside its parents' DOM:
   - parent has overflow: hidden  -> the modal is clipped
   - parent has transform / z-index stacking context -> modal appears behind
     other elements no matter how big its z-index is

   createPortal(children, domNode) renders children into ANOTHER DOM node
   (usually document.body), outside the parent's box.

   Key point: it moves the DOM, NOT the React tree.
   - the portal content is still a CHILD in the React tree:
       it gets context from its React parents
       its events BUBBLE to its React parents (not its DOM parents!)
   - props/state work exactly as if it were rendered in place

   Uses: modals/dialogs, tooltips, dropdown menus, toasts, popovers,
   rendering into a non-React part of the page.
   ============================================================ */

function Modal({ onClose, children }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden"; // lock page scroll
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return createPortal(
    <div
      onClick={onClose} // click on the overlay closes
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", display: "grid", placeItems: "center" }}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()} // clicks inside don't reach the overlay
        style={{ background: "#fff", padding: 20, borderRadius: 8, minWidth: 250 }}
      >
        {children}
        <button onClick={onClose}>Close</button>
      </div>
    </div>,
    document.body
  );
}

export function PortalDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div
      style={{ overflow: "hidden", height: 60, border: "1px dashed gray", transform: "translateZ(0)" }}
      onClick={() => console.log("click bubbled to the React parent (even though the DOM parent is body)")}
    >
      <button onClick={() => setOpen(true)}>Open modal</button>
      {open && (
        <Modal onClose={() => setOpen(false)}>
          <p>I'm rendered in document.body, so overflow:hidden and transform above can't clip me.</p>
        </Modal>
      )}
    </div>
  );
}


/* ============================================================
   PORTALS + CONTEXT: A TOAST SYSTEM

   The provider holds the list of toasts, any component calls toast("..."),
   and the toasts render through a portal in the corner of the page.
   (Libraries: react-hot-toast, sonner.)
   ============================================================ */

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  function toast(message) {
    const id = Date.now();
    setToasts((t) => [...t, { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2500);
  }

  return (
    <ToastContext value={toast}>
      {children}
      {createPortal(
        <div style={{ position: "fixed", bottom: 16, right: 16, display: "grid", gap: 8 }}>
          {toasts.map((t) => (
            <div key={t.id} style={{ background: "#222", color: "#fff", padding: "8px 12px", borderRadius: 6 }}>
              {t.message}
            </div>
          ))}
        </div>,
        document.body
      )}
    </ToastContext>
  );
}

function SaveButton() {
  const toast = useContext(ToastContext);
  return <button onClick={() => toast("✅ Saved!")}>Save</button>;
}

export function ToastDemo() {
  return (
    <ToastProvider>
      <SaveButton />
    </ToastProvider>
  );
}


/* ============================================================
   ACCESSIBILITY & ALTERNATIVES
   A real modal also needs: focus moved into it on open, focus trapped
   inside, focus returned to the trigger on close, aria-labelledby.
   - Native <dialog> element: dialogRef.current.showModal() gives you the
     top layer (no z-index issues), Esc to close and focus handling.
   - Headless libraries (Radix Dialog, shadcn/ui, Headless UI) handle all of
     it and use portals internally. In real projects prefer them.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - Events bubble through the REACT tree: a click inside a portal triggers
     onClick on React ancestors -> stopPropagation where needed.
   - document.body doesn't exist on the server (SSR) -> render portals only
     after mount in Next.js.
   - Forgetting to restore body overflow / remove listeners on close.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is a portal and why use it?
   A: createPortal renders children into a different DOM node (e.g. body)
      to escape overflow/z-index/stacking issues of parent elements —
      used for modals, tooltips, toasts.

   Q: Does a portal break context or event bubbling?
   A: No. It changes only the DOM position; in the React tree it's still a
      child, so it receives context and its events bubble to React parents.

   Q: What else does a good modal need?
   A: Focus management (move, trap, restore), Esc to close, scroll lock,
      aria attributes — or use <dialog> / a headless library.
   ============================================================ */
