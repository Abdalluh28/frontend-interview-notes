/*problems with state management with useState only

1. There are many state variables → too many setters/event handlers spread around.
2. Multiple state updates must happen together (hard to keep them in sync).
3. One state update depends on another (can get buggy or repetitive).

so useReducer solve these problems

*/


/*useReducer

it takes a reducer function and an initial state value as arguments
it returns an array with 2 values
1. the current state value
2. a function to update the state

const [state, dispatch] = useReducer(reducer, initialState)

reducer is a pure function (no side effects) 
takes the current state and the action and returns the new state
Note: state in React is immutable 
so useReducer always returns a new state not editing the old state

action is an object with a type property and a payload property
type is a string that describes the action
payload is the data that the action needs to update the state


When to use useReducer: 

1. Complex state logic (many related values).
2. State transitions that follow clear rules (like a finite state machine).
3. When you want to keep state updates predictable and centralized.
4. When using context for global state (combine useReducer + useContext).
*/