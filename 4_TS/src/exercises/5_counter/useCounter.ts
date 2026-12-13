import { useReducer } from "react";
type State = {
    count: number;
};
type Increment = { type: "increment" };
type Decrement = { type: "decrement" };
type Reset = { type: "reset" };
type IncrementBy = {
    type: "incrementBy";
    amount: number;
};

type Actions = Increment | Decrement | Reset | IncrementBy;

const counterReducer = (state: State, action: Actions): State => {
    switch (action.type) {
        case "increment":
            return { count: state.count + 1 };
        case "decrement":
            return { count: state.count - 1 };
        case "reset":
            return { count: 0 };
        case "incrementBy":
            return { count: state.count + action.amount };
        default: {
            // this pattern is used to ensure that all possible cases are handled
            const _exhaustiveCheck: never = action;
            return _exhaustiveCheck;
            /*
            after all four cases are handled, 
            TS has narrowed action's type inside default by elimination — 
            it knows action can't be any of the four handled types anymore, 
            so the only type left that satisfies "none of the above" 
            is never (the type with zero possible values). 
            Assigning action to a variable typed never is only legal if 
            TS agrees action really has been narrowed to never.
            */
        }
    }
};

export const useCounter = (initial: number = 0) => {
    const [state, dispatch] = useReducer(counterReducer, { count: initial });
    return { state, dispatch };
};
