# Task 5: A Typed `useReducer` — Discriminated Actions + Discriminated State

You've been using discriminated unions for state (`StatusBadge`, `useFetch`). Now let's discriminate on actions too — this is exactly how you'll type a reducer for something like a form, a cart, or a counter with multiple operations. It also happens to line up with the "State Management" topic in your architecture series, so this is good prep either way.

## Build a `useCounter` Hook Using `useReducer`, with Typed, Discriminated Actions:

### 1. Define the State Shape:
```typescript
type CounterState = {
  count: number;
};
```

### 2. Define a Discriminated Union of Actions — not just `{ type: string; payload?: number }`, but a real union where each action carries only the fields it needs:
```typescript
type CounterAction =
  | { type: "increment" }
  | { type: "decrement" }
  | { type: "incrementBy"; amount: number }
  | { type: "reset" };
```

### 3. Write the Reducer Function with the Correct Signature:
```typescript
function counterReducer(state: CounterState, action: CounterAction): CounterState {
  switch (action.type) {
    case "increment":
      return { ...state, count: state.count + 1 };
    case "decrement":
      return { ...state, count: state.count - 1 };
    case "incrementBy":
      return { ...state, count: state.count + action.amount }; // action.amount works here without cast because of discriminated union
    case "reset":
      return { ...state, count: 0 };
    default:
      // Make switch exhaustive to catch unhandled cases
      const _exhaustiveCheck: never = action;
      return state; // or throw new Error("Unknown action")
  }
}
```

### 4. Write the Hook Itself:
```typescript
export const useCounter = (initial: number = 0) => {
  const [state, dispatch] = useReducer(counterReducer, { count: initial });
  return { state, dispatch };
};
'type Usage that should type-check:'
tsx
const { state, dispatch } = useCounter(5);

dispatch({ type: "increment" });          // ok
dispatch({ type: "incrementBy", amount: 3 }); // ok
dispatch({ type: "incrementBy" });        // should ERROR — missing `amount`
dispatch({ type: "nonexistent" });       // should ERROR — invalid type