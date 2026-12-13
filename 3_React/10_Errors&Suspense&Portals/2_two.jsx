// Try it: paste a component into 0_playground/src/App.jsx
// 10_Errors&Suspense&Portals 2 — Suspense in depth, use(promise)
// Docs: https://react.dev/reference/react/Suspense | https://react.dev/reference/react/use

import { Suspense, use, useState, useTransition } from "react";
import { ErrorBoundary } from "./1_one.jsx"; // when pasting into the playground, copy the ErrorBoundary class too

/* ============================================================
   WHAT SUSPENSE IS

   <Suspense fallback={<Spinner />}> shows the fallback while ANY component
   inside it is "not ready yet" (suspended), then shows the real content.

   A component SUSPENDS when, during render, it needs something that isn't
   available yet. Technically it throws a Promise; React catches it, shows the
   closest Suspense fallback, and retries rendering when the promise resolves.
   You never throw promises yourself — these things do it for you:
   - React.lazy components (code not downloaded yet)  — 7_Performance/3
   - use(promise) in React 19 (data not resolved yet)
   - Suspense-enabled data libraries: React Query's useSuspenseQuery,
     Next.js server components, Relay, React Router's <Await>
   useEffect + useState fetching does NOT trigger Suspense.

   Suspense only handles LOADING. Errors (rejected promise, failed chunk)
   go to the nearest ERROR BOUNDARY -> use them together.
   ============================================================ */


/* ============================================================
   use(promise) — READ A PROMISE DURING RENDER (React 19)

       const data = use(promise);
   - not resolved -> component suspends (closest Suspense shows fallback)
   - resolved     -> returns the value
   - rejected     -> throws to the closest error boundary
   - can be called conditionally (unlike other hooks)

   ⚠ The promise must be CACHED / created OUTSIDE the component (or passed
   from a parent, a router loader, or a server component). If you create it
   in render (use(fetch(...))), every render creates a new promise -> it
   suspends forever.
   ============================================================ */

const cache = new Map();
function fetchUser(id) {
  if (!cache.has(id)) {
    cache.set(
      id,
      new Promise((resolve, reject) =>
        setTimeout(() => (id === 3 ? reject(new Error("User 3 not found")) : resolve({ id, name: `User ${id}` })), 1000)
      )
    );
  }
  return cache.get(id); // same promise for the same id
}

function UserCard({ userPromise }) {
  const user = use(userPromise); // suspends until resolved
  return <p>👤 {user.name}</p>;
}

export function UseDemo() {
  const [id, setId] = useState(1);
  return (
    <>
      {[1, 2, 3].map((n) => <button key={n} onClick={() => setId(n)}>user {n}</button>)}
      <ErrorBoundary key={id} fallback={({ error }) => <p>⛔ {error.message}</p>}>
        <Suspense fallback={<p>Loading user...</p>}>
          <UserCard userPromise={fetchUser(id)} />
        </Suspense>
      </ErrorBoundary>
    </>
  );
}


/* ============================================================
   PLACING BOUNDARIES — DESIGN THE LOADING SEQUENCE

   One Suspense around everything:
     -> one spinner until EVERYTHING inside is ready (content appears together)
   Nested Suspense:
     -> outer content shows first, inner parts stream in with their own
        skeletons (page shell -> sidebar -> comments)

       <Suspense fallback={<PageSkeleton />}>
         <Header />
         <Suspense fallback={<PostsSkeleton />}><Posts /></Suspense>
         <Suspense fallback={<CommentsSkeleton />}><Comments /></Suspense>
       </Suspense>

   Siblings inside the SAME boundary are revealed together.
   ============================================================ */


/* ============================================================
   TRANSITIONS: DON'T HIDE WHAT'S ALREADY ON SCREEN

   If content that's already visible suspends again (e.g. switching tabs),
   React would replace it with the fallback — jarring.
   Wrap the update in startTransition: React KEEPS the old UI visible
   (you can dim it with isPending) until the new content is ready.
   Router navigations do this automatically in React Router / Next.js.
   ============================================================ */

export function TransitionSuspenseDemo() {
  const [id, setId] = useState(1);
  const [isPending, startTransition] = useTransition();

  return (
    <>
      {[1, 2, 4].map((n) => (
        <button key={n} onClick={() => startTransition(() => setId(n))}>user {n}</button>
      ))}
      <Suspense fallback={<p>Loading (first time only)...</p>}>
        <div style={{ opacity: isPending ? 0.4 : 1 }}>
          <UserCard userPromise={fetchUser(id)} /> {/* old user stays visible while the new one loads */}
        </div>
      </Suspense>
    </>
  );
}


/* ============================================================
   GOTCHAS
   - Creating the promise inside the component that calls use() -> infinite suspend.
   - Suspense doesn't catch errors -> always pair with an error boundary.
   - A boundary too high -> whole page flashes to a spinner on small changes.
   - Fallbacks should keep layout size (skeletons) to avoid layout shift.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What does Suspense do?
   A: Shows a fallback while components inside it are waiting for something
      (lazy code, a promise read with use, Suspense-enabled data) and reveals
      them when ready.

   Q: What makes a component suspend?
   A: React.lazy, use(promise), or Suspense-enabled libraries. Fetching in
      useEffect doesn't.

   Q: How do Suspense and error boundaries work together?
   A: Suspense handles the pending state; a rejected promise or failed load
      throws to the nearest error boundary.

   Q: What's the rule for promises passed to use()?
   A: They must be stable/cached (created outside render or passed in),
      otherwise each render makes a new one and it never resolves.

   Q: How do you avoid showing the fallback again when switching content?
   A: Wrap the update in startTransition so React keeps the current UI until
      the new one is ready.
   ============================================================ */
