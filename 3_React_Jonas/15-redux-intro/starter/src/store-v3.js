
import { configureStore } from '@reduxjs/toolkit';
import accountReducer from './features/accounts/accountSlice.js'
import customerReducer from './features/customers/customerSlice.js'


const store = configureStore({
    reducer: {
        account: accountReducer,
        customer: customerReducer
    },
    devTools: process.env.NODE_ENV !== 'production',
    middleware: (getDefaultMiddleware) => getDefaultMiddleware()
})

export default store