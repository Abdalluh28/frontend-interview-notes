import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    fullName: "",
    nationalId: "",
    createdAt: "",
}


/*
const customerReducer = (state = initialStateCustomer, action) => {
    switch (action.type) {
        case "customer/createCustomer":
            return {
                ...state,
                fullName: action.payload.fullName,
                nationalId: action.payload.nationalId,
                createdAt: action.payload.createdAt
            }
        case "customer/updateName":
            return {
                ...state,
                fullName: action.payload
            }
        default:
            return state
    }
}


let createCustomer = (fullName, nationalId) => {
    return {
        type: "customer/createCustomer",
        payload: { fullName, nationalId, createdAt: new Date().toString() }
    }
}

let updateCustomer = (fullName) => {
    return {
        type: "customer/updateName",
        payload: fullName
    }
}


export default customerReducer
export { createCustomer, updateCustomer }

*/



// Using Redux Toolkit


const customerSlice = createSlice({
    name: 'customer',
    initialState,
    reducers: {
        createCustomer: {
            prepare: (fullName, nationalId) => {
                return {
                    payload: {fullName, nationalId, createdAt: new Date().toString()}
                }
            }, 

            reducer: (state, action) => {
                state.fullName = action.payload.fullName
                state.nationalId = action.payload.nationalId
                state.createdAt = action.payload.createdAt
            }
        },

        updateName: (state, action) => {
            state.fullName = action.payload
        },
    }
})



export const {createCustomer, updateName} = customerSlice.actions

export default customerSlice.reducer;

