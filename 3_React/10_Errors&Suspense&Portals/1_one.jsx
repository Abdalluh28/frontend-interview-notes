// Try it: paste a component into 0_playground/src/App.jsx
// 10_Errors&Suspense&Portals 1 — Error boundaries
// Docs: https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary | https://github.com/bvaughn/react-error-boundary

import { Component, useState } from "react";

/* ============================================================
   THE PROBLEM

   If a component THROWS while rendering, React can't know what to show,
   so it UNMOUNTS THE WHOLE TREE -> blank white page.
   An ERROR BOUNDARY is a component that catches errors in its children's
   render and shows a fallback UI instead; the rest of the app keeps working.
   ============================================================ */


/* ============================================================
   WHAT IT CATCHES / DOESN'T CATCH

   ✅ catches errors thrown in its descendants:
      - during rendering
      - in lifecycle methods / effects (useEffect, useLayoutEffect)
      - in constructors of class components
      - from Suspense-related loading (a lazy chunk that fails to load)

   ❌ does NOT catch:
      - errors in EVENT HANDLERS (onClick...) -> they don't happen during render;
        use try/catch and put the error in state
      - ASYNC code (setTimeout, promises, fetch.then) -> same: catch it and
        setState, or rethrow during render (see below)
      - errors in the boundary itself (only in its children)
      - server-side rendering errors
   ============================================================ */


/* ============================================================
   HOW TO WRITE ONE — CLASS COMPONENT (still no hook for this)

   - static getDerivedStateFromError(error) -> return new state to show the
     fallback (runs during render, must be pure)
   - componentDidCatch(error, info) -> side effects: log to Sentry etc.
     info.componentStack shows which component failed.

   In real apps most people use the `react-error-boundary` package
   (npm i react-error-boundary):
       <ErrorBoundary FallbackComponent={ErrorFallback} onReset={...} resetKeys={[userId]}>
   and the useErrorBoundary() hook -> showBoundary(error) from handlers/async code.
   ============================================================ */

export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error }; // next render shows the fallback
  }

  componentDidCatch(error, info) {
    console.log("log to monitoring service:", error.message, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return this.props.fallback
        ? this.props.fallback({ error: this.state.error, reset: this.reset })
        : <p>Something went wrong.</p>;
    }
    return this.props.children;
  }
}

function BuggyCounter() {
  const [count, setCount] = useState(0);
  if (count === 3) throw new Error("I crashed at 3!"); // render error -> caught
  return <button onClick={() => setCount((c) => c + 1)}>count {count} (crashes at 3)</button>;
}

function ErrorFallback({ error, reset }) {
  return (
    <div role="alert" style={{ border: "1px solid salmon", padding: 8 }}>
      <p>⛔ {error.message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  );
}

export function BoundaryDemo() {
  return (
    <>
      <ErrorBoundary fallback={ErrorFallback}>
        <BuggyCounter />
      </ErrorBoundary>
      <ErrorBoundary fallback={ErrorFallback}>
        <BuggyCounter /> {/* separate boundary -> crashing the first doesn't affect this one */}
      </ErrorBoundary>
      <p>The rest of the page still works.</p>
    </>
  );
}
// Note: in development React shows an error overlay (Vite) — close it to see the fallback.


/* ============================================================
   ERRORS FROM EVENT HANDLERS & ASYNC CODE

   Option 1: try/catch + error state, render the error yourself.
   Option 2: send it to the nearest boundary: store it in state and THROW
             during render (this is what useErrorBoundary().showBoundary does).
   ============================================================ */

function SaveButton() {
  const [error, setError] = useState(null);
  if (error) throw error; // rethrow during render -> nearest boundary catches it

  async function handleSave() {
    try {
      await Promise.reject(new Error("Save failed (network)"));
    } catch (err) {
      setError(err);
    }
  }

  return <button onClick={handleSave}>Save (fails)</button>;
}

export function AsyncErrorDemo() {
  return (
    <ErrorBoundary fallback={ErrorFallback}>
      <SaveButton />
    </ErrorBoundary>
  );
}


/* ============================================================
   WHERE TO PUT BOUNDARIES
   - one at the TOP of the app: last line of defense ("Something went wrong,
     reload") instead of a white page
   - around each ROUTE/page: a broken page doesn't kill the layout/navigation
     (React Router's errorElement does this — 11_Routing)
   - around risky WIDGETS: charts, third-party embeds, user-generated content
   Too many boundaries = noisy UI; too few = big parts disappear.

   RESETTING
   - a "Try again" button that clears the boundary state
   - reset automatically when something changes: give the boundary a key
     (<ErrorBoundary key={location.pathname}>) or resetKeys in react-error-boundary

   React 19: createRoot(el, { onCaughtError, onUncaughtError, onRecoverableError })
   lets you log all errors in one place.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - The boundary must be ABOVE the failing component, not inside it.
   - Resetting without fixing the cause -> it crashes again immediately.
   - Data-fetching errors from React Query can be sent to boundaries with
     throwOnError (14_React_Query).
   - Errors are rethrown/logged twice in development — normal.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is an error boundary?
   A: A component that catches render/lifecycle errors in its children and
      shows a fallback UI instead of unmounting the whole app.

   Q: What errors don't error boundaries catch?
   A: Errors in event handlers, async code (timeouts, promises), SSR, and in
      the boundary itself.

   Q: Why are error boundaries class components?
   A: They need getDerivedStateFromError / componentDidCatch, which have no
      hook equivalents yet. Libraries like react-error-boundary wrap them.

   Q: How do you send an async error to an error boundary?
   A: Catch it, store it in state and throw it during render (or use
      showBoundary from react-error-boundary).

   Q: Where do you place error boundaries?
   A: At the app root, around each route, and around risky widgets.
   ============================================================ */
