import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    balance: 0,
    loan: 0,
    loanPurpose: "",
    isLoading: false
}


/*
const accountReducer = (state = initialStateAccount, action) => {
    switch (action.type) {
        case "account/deposit":
            return {
                ...state,
                balance: state.balance + action.payload,
                isLoading: false
            }
        case "account/withdraw":
            if (state.balance < action.payload) return state;
            return {
                ...state,
                balance: state.balance - action.payload,
            }
        case "account/requestLoan":
            if (state.loan > 0) return state;
            return {
                ...state,
                loan: action.payload.amount,
                loanPurpose: action.payload.purpose,
                balance: state.balance + action.payload.amount
            }
        case "account/payLoan":
            return {
                ...state,
                balance: state.balance - state.loan
                loan: 0,
                loanPurpose: "",
            }
        case 'account/loading': {
            return {
                ...state, 
                isLoading: !state.isLoading
            }
        }
        default:
            return state
    }
}


let deposit = (amount, currency) => {
    if (currency === 'USD') return { type: "account/deposit", payload: amount }

    return async (dispatch, getState) => {
        dispatch({ type: "account/loading" })
        const res = await fetch(`https://api.frankfurter.app/latest?amount=${amount}&from=${currency}&to=USD`)
        const data = await res.json()
        const newAmount = data.rates.USD;

        dispatch({ type: "account/deposit", payload: newAmount })
    }

}

let withdraw = (amount) => {
    return { type: "account/withdraw", payload: amount }
}

let requestLoan = (amount, purpose) => {
    return { type: "account/requestLoan", payload: { amount, purpose } }
}

let payLoan = () => {
    return { type: "account/payLoan" }
}



export default accountReducer
export { deposit, withdraw, requestLoan, payLoan }
*/



// Using Redux Toolkit


const accountSlice = createSlice({
    name: 'account',
    initialState,
    reducers: {
        deposit: (state, action) => {
            state.balance += action.payload
            state.isLoading = false
        },
        withdraw: (state, action) => {
            if (state.balance < action.payload) return;
            state.balance -= action.payload
        },
        requestLoan: {

            prepare: (amount, purpose) => {
                return {
                    payload: {
                        amount,
                        purpose
                    }
                }
            },

            reducer: (state, action) => {
                if (state.loan > 0) return;
                state.loan = action.payload.amount;
                state.loanPurpose = action.payload.purpose;
                state.balance += action.payload.amount
            }
        },
        payLoan: (state) => {
            state.balance -= state.loan
            state.loan = 0;
            state.loanPurpose = "";
        }, 
        loading: (state) => {
            state.isLoading = !state.isLoading
        }
    }
})



export const { withdraw, requestLoan, payLoan } = accountSlice.actions


// middleware thunk function
export const deposit = (amount, currency) => {
    if (currency === 'USD') return { type: 'account/deposit', payload: amount }


    return async (dispatch, getState) => {
        dispatch({type: 'account/loading' })
        const res = await fetch(`https://api.frankfurter.app/latest?amount=${amount}&from=${currency}&to=USD`)
        const data = await res.json()
        const newAmount = data.rates.USD;

        dispatch({ type: 'account/deposit', payload: newAmount })
    }
}



export default accountSlice.reducer