// Try it: import a demo into 0_playground/src/App.jsx
// 18_React19&Modern 1 — React 19: Actions, useOptimistic, use, ref as prop, metadata & resource APIs, removed APIs
// Docs: https://react.dev/blog/2024/12/05/react-19 | https://react.dev/reference/react/useOptimistic | https://react.dev/blog/2024/04/25/react-19-upgrade-guide

import { useState, useTransition, useOptimistic, useActionState, useRef } from "react";
import { preconnect } from "react-dom";

/* ============================================================
   REACT 19 (Dec 2024) — THE BIG THEMES
   1. ACTIONS: async functions inside transitions manage pending state,
      errors, forms and optimistic updates for you
   2. SERVER COMPONENTS & SERVER FUNCTIONS are stable (17_SSR&Next.js/2)
   3. less boilerplate: ref as a prop, <Context> as provider, use()
   4. document metadata, stylesheets and resource preloading built in
   Then 19.1 (Mar 2025), 19.2 (Oct 2025), 19.3 (Sep 2026) -> 2_two.jsx
   ============================================================ */


/* ============================================================
   ACTIONS = ASYNC TRANSITIONS

   React 18: startTransition only accepted SYNC functions.
   React 19: the function can be ASYNC. While it runs, isPending is true;
   state updates inside are applied together when it finishes.
   Any function used this way is called an "Action".

   Built on top of this:
   - useActionState(action, initial) -> [state, dispatch, isPending]   (12_Forms/1)
   - <form action={fn}> + useFormStatus()                              (12_Forms/1)
   - useOptimistic                                                     (below)

   Note: after an `await` inside startTransition, wrap further state updates
   in another startTransition (a current limitation of async context).
   ============================================================ */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function UpdateNameDemo() {
  const [name, setName] = useState("Abdo");
  const [error, setError] = useState(null);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef(null);

  function handleSave() {
    const next = inputRef.current.value;
    startTransition(async () => {                 // async Action
      await sleep(800);                          // pretend API
      if (next.length < 2) {
        startTransition(() => setError("Too short"));
        return;
      }
      startTransition(() => {
        setName(next);
        setError(null);
      });
    });
  }

  return (
    <div>
      <p>Name: {name}</p>
      <input ref={inputRef} defaultValue={name} />
      <button onClick={handleSave} disabled={isPending}>{isPending ? "Saving..." : "Save"}</button>
      {error && <small style={{ color: "crimson" }}> {error}</small>}
    </div>
  );
}


/* ============================================================
   useOptimistic — SHOW THE RESULT BEFORE THE SERVER ANSWERS

       const [optimisticState, addOptimistic] = useOptimistic(state, (current, value) => next);

   - while an Action is pending, optimisticState shows your guess
   - when the Action finishes, it automatically goes back to the REAL `state`
     (updated with the server result -> or unchanged if it failed = rollback)
   - call addOptimistic INSIDE an Action / form action
   Compare: React Query's onMutate/rollback (14_React_Query/3) — useOptimistic
   is the built-in, component-level version.
   ============================================================ */

let failNextMessage = false;
async function sendMessageToServer(text) {
  await sleep(1200);
  if (failNextMessage) {
    failNextMessage = false;
    throw new Error("Network error");
  }
  return { id: Date.now(), text };
}

export function ChatDemo() {
  const [messages, setMessages] = useState([{ id: 1, text: "Hi 👋" }]);
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (current, newText) => [...current, { id: "temp", text: newText, sending: true }]
  );

  const [error, sendAction, isPending] = useActionState(async (_prev, formData) => {
    const text = formData.get("text");
    addOptimisticMessage(text);                    // instant
    try {
      const saved = await sendMessageToServer(text);
      setMessages((m) => [...m, saved]);           // real state -> optimistic view replaced
      return null;
    } catch (e) {
      return e.message;                            // state unchanged -> optimistic message disappears
    }
  }, null);

  return (
    <div>
      <ul>
        {optimisticMessages.map((m) => (
          <li key={m.id} style={{ opacity: m.sending ? 0.5 : 1 }}>
            {m.text} {m.sending && <small>(sending...)</small>}
          </li>
        ))}
      </ul>
      <form action={sendAction}>
        <input name="text" placeholder="Message" />
        <button disabled={isPending}>Send</button>
        <label>
          <input type="checkbox" onChange={(e) => (failNextMessage = e.target.checked)} /> fail next
        </label>
      </form>
      {error && <p style={{ color: "crimson" }}>⛔ {error}</p>}
    </div>
  );
}


/* ============================================================
   LESS BOILERPLATE
   - use(promise) / use(context): read a promise (suspends) or context, even
     conditionally                                    (10_Errors&Suspense&Portals/2)
   - ref is a normal prop for function components; forwardRef no longer
     needed                                           (5_Refs/2)
   - ref callbacks can return a cleanup function      (5_Refs/2)
   - <Context value={...}> instead of <Context.Provider>   (6_Reducer&Context/2)
   - useDeferredValue(value, initialValue): an initial value for the first render
   - better hydration error messages (shows a diff), errors reported once,
     createRoot options onCaughtError / onUncaughtError   (10_Errors.../1)
   ============================================================ */


/* ============================================================
   DOCUMENT METADATA, STYLESHEETS, RESOURCES

   Render <title>, <meta>, <link> anywhere in the tree; React HOISTS them to
   <head> (and removes them when the component unmounts). No react-helmet.

       function ProductPage({ product }) {
         return (
           <article>
             <title>{product.name} | My Store</title>
             <meta name="description" content={product.summary} />
             <h1>{product.name}</h1>
           </article>
         );
       }

   Stylesheets: <link rel="stylesheet" href="..." precedence="default" />
   -> React inserts it once, in order, and waits for it before showing the
   content (no flash of unstyled content).

   Resource hints from react-dom: preload, preinit, preconnect, prefetchDNS
       preload("/fonts/cairo.woff2", { as: "font", type: "font/woff2" });
   ============================================================ */

export function MetadataDemo() {
  const [page, setPage] = useState("Home");
  preconnect("https://fonts.gstatic.com"); // React adds <link rel="preconnect"> to <head> once

  return (
    <div>
      <title>{`${page} | React notes`}</title> {/* look at the browser tab title */}
      <meta name="description" content={`The ${page} page`} />
      <button onClick={() => setPage("Home")}>Home</button>
      <button onClick={() => setPage("Orders")}>Orders</button>
      <p>Current page: {page} (check the tab title and the &lt;head&gt; in DevTools)</p>
    </div>
  );
}


/* ============================================================
   REMOVED / DEPRECATED IN 19 (you'll meet them in old code)
   - ReactDOM.render / hydrate -> createRoot / hydrateRoot
   - propTypes and defaultProps on FUNCTION components -> TypeScript +
     default parameter values
   - string refs (ref="input"), legacy context (contextTypes), createFactory
   - react-test-renderer deprecated -> React Testing Library
   - element.ref -> it's props.ref now
   The upgrade guide has codemods: npx codemod@latest react/19/migration-recipe
   ============================================================ */


/* ============================================================
   GOTCHAS
   - useOptimistic updates outside an Action/transition -> warning and the
     value snaps back immediately.
   - State updates after `await` in startTransition need their own
     startTransition to be part of the transition.
   - <title> rendered by two components at once -> both exist; keep one
     owner per page (usually the page component).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What are Actions in React 19?
   A: Async functions run inside transitions (startTransition, form action,
      useActionState). React tracks their pending state and batches their
      updates; they power forms and optimistic UI.

   Q: How does useOptimistic work?
   A: It returns a temporary state shown while an Action is pending; when
      the Action ends it falls back to the real state, so failures roll back
      automatically.

   Q: Name React 19 features that remove boilerplate.
   A: ref as a prop (no forwardRef), <Context> as provider, use() for
      promises/context, ref cleanup functions, metadata tags in components.

   Q: How do you set the page title in React 19 without a library?
   A: Render <title> (and <meta>) inside the component; React hoists them to
      the document head.
   ============================================================ */
