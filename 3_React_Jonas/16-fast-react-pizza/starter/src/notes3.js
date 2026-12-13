/*

we can use defaultValue instead of value in inputs to make it changeable

Redux recommends doing data mnipulation in useSelector hook, like this:
const totalQuantity = useSelector(state => 
    state.cart.cart.reduce((total, item) => total + item.quantity, 0))

Redux also recommends making these selectors inside the slice 
starting with get keyword, all in the slice


if we want to call an action inside a function, 
we can use store.dispatch() like in the CreateOrder.jsx
but this is not recommended, 
because it deactivates some performance optimizations of redux on this page
*/

/*

createAsyncThunk is a function that creates a thunk action creator
it takes 2 arguments: the name of the action and a function that returns a promise
we will not use the name of the action, but still React needs it internally

the function passed to createAsyncThunk will be called automatically when the thunk is dispatched
and it will return a promise that resolves to the value returned by the function

createAsyncThunk produce 3 additional action types: pending, fulfilled and rejected


then we can use this thunk in the reducer using extraReducer and builder 
extraReducer: (builder) => {
    builder
    .addCase(fetchAddress.fulfilled, (state, action) => {
        state.address = action.payload    
    })
    .addCase(fetchAddress.pending, (state) => {
        state.status = 'loading';
    })
    .addCase(fetchAddress.rejected, (state) => {
        state.status = 'error';
        state.error = 'There was an error getting your address';
    })
}


the flow of createAsyncThunk is:
1. create an action creator with createAsyncThunk(actoin's name, function that returns a promise)
2. use it in the reducer using extraReducer
3. define the action types using builder.addCase
4. dispatch the action


*/

/* useFetcher

useFetcher is a hook used for working with data fetching and mutations 
(loader and action in router v6)
it is used to fetch data from another route without having to call this route directly
like fetching menu data in Order.jsx

it returns an object with the following properties:
- Form,     A special <form> component tied to the fetcher
- submit,   Function to programmatically submit a form
- load,     Function to manually load data
- data,     The data returned from the loader or action
- state,    "idle" | "submitting" | "loading"
- formData,  The form data being submitted (if any)


*/

/*
if we use an action inside a component not existing in the router in App.jsx
we can place this action in the router of the parent component in App.jsx 
like order/:orderId and updateOrder
*/

/*
revalidation means that 
the React Router knows that the data for this route has changed due to an action
and then it will refetch the data and re-render the component
like fetcher.form component

*/