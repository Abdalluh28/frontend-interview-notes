import { useReducer } from "react";

const initialState = {
    count: 0,
};

// types:
type State = {
    count: number;
};
// type Action = {
//     type: "increment" | "decrement" | "reset";
//     payload?: number;
// };
type Action =
    | {
          type: "increment";
          payload: number;
      }
    | {
          type: "decrement";
          payload: number;
      }
    | {
          type: "reset";
      };

const reducer = (state: State, action: Action) => {
    switch (action.type) {
        case "increment":
            return { count: state.count + action.payload };
        case "decrement":
            return { count: state.count - action.payload };
        case "reset":
            return initialState;
        default:
            return state;
    }
};

const Counter = () => {
    const [state, dispatch] = useReducer(reducer, initialState);
    return (
        <>
            <h1>Count: {state.count}</h1>
            <button
                onClick={() => dispatch({ type: "increment", payload: 10 })}
            >
                Increment
            </button>
            <button
                onClick={() => dispatch({ type: "decrement", payload: 10 })}
            >
                Decrement
            </button>
            <button onClick={() => dispatch({ type: "reset" })}>Reset</button>
        </>
    );
};

export default Counter;
