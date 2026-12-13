// Try it: paste a component into 0_playground/src/App.jsx
// 4_Effects 2 — Cleanup, data fetching, race conditions, AbortController
// Docs: https://react.dev/learn/synchronizing-with-effects#fetching-data

import { useState, useEffect } from "react";

/* ============================================================
   CLEANUP FUNCTION

   Runs:
   1. before the effect runs AGAIN (deps changed) — cleans the previous run
   2. when the component UNMOUNTS

   Rule: whatever the effect starts, the cleanup must stop/undo.
       setInterval        -> clearInterval
       addEventListener   -> removeEventListener
       subscribe / connect -> unsubscribe / disconnect
       fetch              -> abort (or ignore the result)
       animation          -> reset

   Without it: memory leaks, duplicate listeners, setState on unmounted
   components, race conditions.

   StrictMode (dev) runs mount -> cleanup -> mount on purpose to prove your
   cleanup works. If the app behaves the same, the cleanup is correct.
   ============================================================ */

export function Timer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((s) => s + 1); // updater -> no need for `seconds` in deps
    }, 1000);
    return () => clearInterval(id); // without this: StrictMode = 2 intervals, +2 per second
  }, []);

  return <p>{seconds}s</p>;
}

export function KeyListener({ onEscape = () => console.log("escape") }) {
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onEscape();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey); // same function reference!
  }, [onEscape]);

  return <p>Press Esc</p>;
}


/* ============================================================
   DATA FETCHING IN AN EFFECT — THE FULL CORRECT VERSION

   Needs: loading state, error state, and protection from RACE CONDITIONS.

   RACE CONDITION:
   user types "rea" -> request A starts
   user types "react" -> request B starts
   B returns first, then A returns LAST -> the UI shows results for "rea"
   while the input says "react".

   Fix 1 — ignore flag: the cleanup marks the old request as stale.
   Fix 2 — AbortController: the cleanup actually CANCELS the old request
           (saves bandwidth). fetch then rejects with an AbortError,
           which must not be shown as a real error.
   ============================================================ */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// fake API: shorter queries are SLOWER -> guarantees out-of-order responses
async function searchMovies(query, signal) {
  await sleep(1500 - query.length * 200);
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  return [`${query} 1`, `${query} 2`];
}

export function MovieSearch() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (query.length < 2) {
      setMovies([]);
      setError("");
      setIsLoading(false); // the previous (aborted) request never reached its finally
      return;
    }

    const controller = new AbortController();

    async function fetchMovies() {
      try {
        setIsLoading(true);
        setError("");
        // real code: const res = await fetch(url, { signal: controller.signal });
        //            if (!res.ok) throw new Error("Something went wrong");
        const data = await searchMovies(query, controller.signal);
        setMovies(data);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message); // abort is not a real error
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    fetchMovies();
    return () => controller.abort(); // cancel the previous request on every new keystroke
  }, [query]);

  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" />
      {isLoading && <p>Loading...</p>}
      {error && <p>⛔ {error}</p>}
      {!isLoading && !error && <ul>{movies.map((m) => <li key={m}>{m}</li>)}</ul>}
    </>
  );
}

/* Same idea with an ignore flag (works with any async function):

   useEffect(() => {
     let ignore = false;
     fetchUser(id).then(data => { if (!ignore) setUser(data); });
     return () => { ignore = true; };
   }, [id]);
*/


/* ============================================================
   WHY NOT FETCH IN EFFECTS IN REAL APPS

   Effect fetching works, but you must handle by hand:
   - race conditions, loading/error states
   - no caching -> refetch every mount, back button shows spinner again
   - network waterfalls: parent fetches, renders child, child fetches...
   - doesn't run on the server
   - no retries, no refetch on window focus, no deduping

   So in real apps:
   - React Query / SWR / RTK Query for client-side server state (14_React_Query)
   - framework data loading (Next.js server components, React Router loaders)
   Know how to do it manually (to understand what libraries solve), but use a library in production.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - removeEventListener needs the SAME function reference as add.
   - "Can't perform a React state update on an unmounted component" warning
     was removed in React 18, but the leak/race is still a real bug.
   - Debounce search: wrap the fetch in setTimeout inside the effect and
     clearTimeout in the cleanup.
   - Fetch runs twice in dev -> StrictMode. Don't "fix" it with a ref flag;
     make the cleanup correct (abort/ignore).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: When does the cleanup function run?
   A: Before the effect runs again (when deps change) and when the
      component unmounts.

   Q: What is a race condition in data fetching? How do you fix it?
   A: Responses arrive out of order and an old response overwrites a newer
      one. Fix with an ignore flag in the cleanup, or cancel the previous
      request with AbortController.

   Q: Why does my effect fetch twice in development?
   A: StrictMode mounts, unmounts and remounts to verify cleanup. It's
      dev-only. Make the effect safe (abort/ignore) instead of hiding it.

   Q: What are the downsides of fetching in useEffect?
   A: No caching, manual loading/error/race handling, waterfalls, no SSR.
      Libraries like React Query or framework loaders solve these.

   Q: How would you debounce a search input with useEffect?
   A: Start a setTimeout in the effect that fires the request, and
      clearTimeout in the cleanup so each keystroke cancels the previous one.
   ============================================================ */
