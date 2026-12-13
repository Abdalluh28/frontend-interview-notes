// Try it: paste a component into 0_playground/src/App.jsx
// 4_Effects 4 — You might not need an effect
// Docs: https://react.dev/learn/you-might-not-need-an-effect

import { useState, useEffect, useMemo } from "react";

/* ============================================================
   THE IDEA

   Effects are an ESCAPE HATCH for syncing with EXTERNAL systems.
   If there's no external system involved, you probably don't need one.

   Unnecessary effects:
   - cause an extra render (render with stale value -> effect -> setState -> render again)
   - make the UI flash with the old value
   - create chains that are hard to follow and debug

   This is one of the most important ideas for writing clean React.
   ============================================================ */


/* ============================================================
   CASE 1: TRANSFORMING DATA FOR RENDERING -> derive it

   ❌ const [fullName, setFullName] = useState("");
      useEffect(() => setFullName(first + " " + last), [first, last]);

   ✅ const fullName = first + " " + last;
   ============================================================ */


/* ============================================================
   CASE 2: EXPENSIVE CALCULATION -> useMemo (not an effect)
   ============================================================ */

export function TodoList({ todos = [], filter = "all" }) {
  // ❌ const [visible, setVisible] = useState([]);
  //    useEffect(() => setVisible(filterTodos(todos, filter)), [todos, filter]);

  const visible = useMemo(
    () => todos.filter((t) => filter === "all" || (filter === "done" ? t.done : !t.done)),
    [todos, filter]
  ); // ✅ only recalculates when todos/filter change

  return <ul>{visible.map((t) => <li key={t.id}>{t.text}</li>)}</ul>;
}


/* ============================================================
   CASE 3: RESETTING ALL STATE WHEN A PROP CHANGES -> key

   ❌ useEffect(() => { setComment(""); }, [userId]);
      (renders once with the old comment, then clears it)

   ✅ <Profile key={userId} userId={userId} />
   ============================================================ */


/* ============================================================
   CASE 4: LOGIC CAUSED BY A USER ACTION -> event handler

   ❌ const [submitted, setSubmitted] = useState(false);
      useEffect(() => { if (submitted) post("/api/order"); }, [submitted]);

   ✅ function handleSubmit() { post("/api/order"); }

   Same for "show a toast when the user adds to cart": put it in the
   click handler, not in an effect that watches the cart. Otherwise the toast
   also fires on page refresh when the cart is restored.
   ============================================================ */


/* ============================================================
   CASE 5: CHAINS OF EFFECTS -> compute everything in the handler

   ❌ useEffect(() => { if (card.gold) setGoldCount(c => c + 1); }, [card]);
      useEffect(() => { if (goldCount > 3) setRound(r => r + 1); }, [goldCount]);
      useEffect(() => { if (round > 5) setGameOver(true); }, [round]);
      -> 3 extra renders and impossible to follow

   ✅ do it all in the event handler that plays the card, and derive what
      you can (const isGameOver = round > 5).
   ============================================================ */


/* ============================================================
   CASE 6: NOTIFYING THE PARENT ABOUT A CHANGE -> call it in the handler

   ❌ useEffect(() => { onChange(isOn); }, [isOn, onChange]);

   ✅ function handleClick() {
        const next = !isOn;
        setIsOn(next);
        onChange(next);   // both updates batched in ONE render
      }

   Or even better: lift the state up and make the component controlled.
   ============================================================ */

export function Toggle({ onChange = (v) => console.log("parent knows:", v) }) {
  const [isOn, setIsOn] = useState(false);

  function handleClick() {
    const next = !isOn;
    setIsOn(next);
    onChange(next);
  }

  return <button onClick={handleClick}>{isOn ? "ON" : "OFF"}</button>;
}


/* ============================================================
   WHEN AN EFFECT *IS* RIGHT

   - connecting to something external while the component is shown
     (WebSocket, chat room, map widget, third-party library)
   - browser APIs: event listeners on window/document, IntersectionObserver,
     ResizeObserver, document.title
   - timers tied to the component being visible
   - fetching data when there's no library (with cleanup!)
   - syncing to localStorage / analytics on view
   ============================================================ */

export function OnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []); // ✅ external system: the browser
  // (React also has useSyncExternalStore for exactly this kind of subscription)

  return <p>{isOnline ? "🟢 online" : "🔴 offline"}</p>;
}


/* ============================================================
   CHECKLIST BEFORE WRITING useEffect
   1. Can I calculate it during render?                 -> variable / useMemo
   2. Does it happen because of a user action?          -> event handler
   3. Do I want to reset state when a prop changes?     -> key
   4. Is it data fetching?                              -> React Query / framework
   5. Is it a subscription to an external store?        -> useSyncExternalStore
   6. Is it really syncing with something outside React? -> useEffect ✅
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: When should you NOT use useEffect?
   A: For data you can derive from props/state, for logic triggered by user
      events, for resetting state on prop change (use key), and for chains
      of state updates. Effects are for syncing with external systems.

   Q: What's wrong with deriving state inside an effect?
   A: It causes an extra render with stale data first, then a second render
      with the correct value — slower and can flash old UI.

   Q: Where should you put "send analytics when the user clicks Buy"?
   A: In the click handler. It's caused by an event, not by rendering.

   Q: What is useSyncExternalStore?
   A: A hook to subscribe to an external store (browser API, non-React store)
      safely with concurrent rendering. Libraries like Zustand and Redux use it.
   ============================================================ */
