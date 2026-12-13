/*Redux

redux is a 3rd party library to manage the global state
all global state is stored in a globally accessible object called store
which is easy to update using actions (like useReducer)


action creator: a function that returns an action object 
(totally optional, it is just a convention)

we use combineReducers to combine multiple reducers into one reducer function
then createStore function to create a store from the reducer function

if multiple reducers have the same action type, the action will be dispatched to all of them
each one update its state separately
but if one reducer has the same action type twice, it will run the first one only.

*/


/* store-v2

to organize redux code, we create a separate folder for each feature
then create a separate file for each feature 
and a slice for each reducer that contains the initialState, reducers, and action creators


same as context api, 
we wrap the app in a provider that provides the store (provider from react-redux)

get the data from the store by using useSelector hook, 
the name of the reducer in useSelector must be the same as the name of the slice in the store file

dispatching actions is done by using useDispatch hook

*/



/* redux thunk

we cannot make API calls in the reducer, as it is a pure function with no side effects

here where middlewares come in, 
functions that run between dispatching an action and reaching the reducer
this is the perfect place to make API calls, timers, logging, etc.
the place to make side effects

middlewares are from redux-thunk library

in the acction creator, we return a function that takes dispatch as an argument
React knows that this is a thunk function and will call it with dispatch as an argument


*/


/*redux toolkit

big advantages of redux toolkit over redux:
1. we can mutate the state directly in the reducer (it uses immer library under the hood)
2. action creators are automatically created 
3. automatic setup of thunk middleware and redux devtools


store-v3.js

we use configureStore function from redux toolkit to create the store
and use createSlice function from redux toolkit to create the slices,
which contains the initialState, reducers, and action creators

this reducer returns an object with the same name as the slice,
containing the reducer function and the action creators in actions property


requestLoan:
in the automatic action creators, we can not pass more than one argument as payload,
so we can make a prepare() function that returns an object with the arguments we want to pass
and use it in the action creator as payload


for thunk middleware, we use createAsyncThunk function but not in this project
but we will use the async function in the reducer function itself



side effects like updatedAt in customerSlice (createCustomer function) 
should be also in prepar function
so if we have one variable in the payload and another one computed in the reducer, 
we should compute it in a prepare function and return it in the payload object
*/



/* Redux VS Context API

Context API: 
- built-in to React, no need to install anything
- easy to use up to a single context
- addtional state 'slide' needs new context, set up from scratch ("provider hell" problem)
- no mechanism for async actions (like API calls)
- hard performance optimization
- React devtools (not as powerful as Redux devtools)


Redux: 
- 3rd party library, need to install it
- more work to set up initially
- once set up, easy to create additional state slices
- support middlewares for async actions
- performance is optimized out of the box
- Redux devtools

*/

/*when to use each one

Context API:
- when having a value that does not change often (like a theme or language)
- when we need to solve a simple prop drilling problem
- when we need to manage state in a local sub-tree 
    (ex: compound component pattern - will be covered later)


Redux:
- when having a lot of global UI state that needs to be updated frequently (like a shopping cart)
- perfect with complex state with nested objects and arrays, 
because we can mutate the state using Redux Toolkit


*/