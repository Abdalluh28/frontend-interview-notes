import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    cart: [],
}


const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        addToCart: (state, action) => {
            const existingItem = state.cart.find(item => item.pizzaId === action.payload.pizzaId);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                state.cart.push(action.payload);
            }
        },
        removeFromCart: (state, action) => {
            state.cart = state.cart.filter(item => item.pizzaId !== action.payload);
        },
        plusItem: (state, action) => {
            const item = state.cart.find(item => item.pizzaId === action.payload);
            if (item) {
                item.quantity += 1;
            }
        },
        minusItem: (state, action) => {
            const item = state.cart.find(item => item.pizzaId === action.payload);
            if (item && item.quantity > 1) {
                item.quantity -= 1;
            } else {
                state.cart = state.cart.filter(item => item.pizzaId !== action.payload);
            }
        },
        clearCart: (state) => {
            state.cart = [];
        }
    }
})


export const { addToCart, removeFromCart, plusItem, minusItem, clearCart } = cartSlice.actions;

export default cartSlice.reducer;

export const getCart = state => state.cart.cart

export const getTotalQuantity = state => state.cart.cart.reduce((total, item) => total + item.quantity, 0)

export const getTotalPrice = state => state.cart.cart.reduce((total, item) => total + item.unitPrice * item.quantity, 0)