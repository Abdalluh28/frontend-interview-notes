// Try it: paste a component into 0_playground/src/App.jsx
// 6_Reducer&Context 1 — useReducer
// Docs: https://react.dev/learn/extracting-state-logic-into-a-reducer | https://react.dev/reference/react/useReducer

import { useReducer, useEffect } from "react";

/* ============================================================
   WHY useReducer

   useState gets messy when:
   - many pieces of state change TOGETHER in one event
     (status + questions + index + answer + points...)
   - the next state depends on several other pieces of state
   - update logic is spread across many event handlers
   - one event handler calls 4 setters

   useReducer moves ALL the update logic into ONE pure function outside the
   component. Event handlers just describe WHAT happened.

       const [state, dispatch] = useReducer(reducer, initialState);

       function reducer(state, action) {
         switch (action.type) {
           case "added": return { ...state, items: [...state.items, action.payload] };
           default: throw new Error("Unknown action " + action.type);
         }
       }

       dispatch({ type: "added", payload: item });

   Flow:  event -> dispatch(action) -> React calls reducer(currentState, action)
          -> returns NEXT state -> re-render
   Same idea as Redux (and Array.prototype.reduce: (acc, item) => newAcc).
   ============================================================ */


/* ============================================================
   REDUCER RULES
   1. PURE: same state + action -> same result. No fetch, no timers,
      no random, no Date.now() inside (put those in the handler and send the
      result in the payload).
   2. IMMUTABLE: return a NEW object, never mutate state.
   3. Each action = one user interaction ("answered", "tick", "restarted"),
      even if it changes many fields. Name actions as events, not setters.
   4. Always handle unknown actions (throw) so typos don't fail silently.
   ============================================================ */

const QUESTIONS = [
  { q: "Which hook re-renders when changed?", options: ["useRef", "useState"], correct: 1, points: 10 },
  { q: "Where must side effects go?", options: ["render", "effects / handlers"], correct: 1, points: 20 },
];

const initialState = {
  questions: [],
  status: "loading", // "loading" | "error" | "ready" | "active" | "finished"
  index: 0,
  answer: null,
  points: 0,
  secondsRemaining: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "dataReceived":
      return { ...state, questions: action.payload, status: "ready" };
    case "dataFailed":
      return { ...state, status: "error" };
    case "start":
      return { ...state, status: "active", secondsRemaining: state.questions.length * 15 };
    case "newAnswer": {
      const question = state.questions[state.index];
      const isCorrect = action.payload === question.correct;
      return {
        ...state,
        answer: action.payload,
        points: isCorrect ? state.points + question.points : state.points, // several fields, one event
      };
    }
    case "nextQuestion":
      return { ...state, index: state.index + 1, answer: null };
    case "finish":
      return { ...state, status: "finished" };
    case "restart":
      return { ...initialState, questions: state.questions, status: "ready" };
    case "tick":
      return {
        ...state,
        secondsRemaining: state.secondsRemaining - 1,
        status: state.secondsRemaining <= 1 ? "finished" : state.status,
      };
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

export function Quiz() {
  const [{ questions, status, index, answer, points, secondsRemaining }, dispatch] =
    useReducer(reducer, initialState);

  useEffect(() => {
    const id = setTimeout(() => dispatch({ type: "dataReceived", payload: QUESTIONS }), 500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (status !== "active") return;
    const id = setInterval(() => dispatch({ type: "tick" }), 1000); // dispatch is stable -> no deps issue
    return () => clearInterval(id);
  }, [status]);

  const maxPoints = questions.reduce((sum, q) => sum + q.points, 0); // derived
  const isLast = index === questions.length - 1;

  if (status === "loading") return <p>Loading...</p>;
  if (status === "ready") return <button onClick={() => dispatch({ type: "start" })}>Start quiz</button>;
  if (status === "finished")
    return (
      <>
        <p>You scored {points} / {maxPoints}</p>
        <button onClick={() => dispatch({ type: "restart" })}>Restart</button>
      </>
    );

  const question = questions[index];
  return (
    <div>
      <p>⏱ {secondsRemaining}s — {index + 1}/{questions.length} — {points} pts</p>
      <h4>{question.q}</h4>
      {question.options.map((opt, i) => (
        <button
          key={opt}
          disabled={answer !== null}
          style={{ background: answer === null ? "" : i === question.correct ? "lightgreen" : "salmon" }}
          onClick={() => dispatch({ type: "newAnswer", payload: i })}
        >
          {opt}
        </button>
      ))}
      {answer !== null && (
        <button onClick={() => dispatch({ type: isLast ? "finish" : "nextQuestion" })}>
          {isLast ? "Finish" : "Next"}
        </button>
      )}
    </div>
  );
}


/* ============================================================
   useState vs useReducer

   useState                                | useReducer
   ----------------------------------------|----------------------------------------
   independent, simple values              | related values that change together
   update logic is trivial                 | complex logic, many cases
   few event handlers                      | logic shared by many handlers
   less code                               | more code, but logic is in one place,
                                           | easy to test (pure function) and debug
                                           | (log every action)

   Bonus: dispatch has a STABLE identity -> safe to pass down or use in
   effects without adding deps. And the reducer always reads the LATEST
   state -> fixes stale-closure problems in intervals (4_Effects/3).

   Under the hood, useState is implemented with useReducer.
   Lazy init: useReducer(reducer, arg, init) -> init(arg) runs once.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - Forgetting `return` in a case -> state becomes undefined.
   - Forgetting `...state` -> other fields disappear.
   - Side effects inside the reducer (fetch, localStorage) -> impure, runs
     twice in StrictMode.
   - `const x` in two cases of the same switch -> wrap the case in { }.
   - dispatch doesn't change `state` in the current render either (snapshot).
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is a reducer?
   A: A pure function (state, action) => nextState that holds all the update
      logic. Components dispatch actions describing what happened.

   Q: When would you choose useReducer over useState?
   A: When several pieces of state change together, logic is complex or
      shared across handlers, or the next state depends on other state.

   Q: Why must reducers be pure?
   A: React may call them more than once (StrictMode, concurrent rendering)
      and they must give the same result. It also makes them easy to test.

   Q: Why is dispatch useful in effects?
   A: Its identity is stable, so it doesn't need to be a dependency, and the
      reducer always sees the latest state, avoiding stale closures.
   ============================================================ */
