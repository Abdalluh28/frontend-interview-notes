import { combineReducers, createStore } from "redux";


const initialStateAccount = {
    balance: 0,
    loan: 0,
    loanPurpose: "",
}

const initialStateCustomer = {
    fullName: "",
    nationalId: "",
    createdAt: "",
}

const accountReducer = (state = initialStateAccount, action) => {
    switch (action.type) {
        case "account/deposit":
            return {
                ...state,
                balance: state.balance + action.payload,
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
                loan: 0,
                loanPurpose: "",
                balance: state.balance - state.loan
            }
        default:
            return state
    }
}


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

const rootReducer = combineReducers({
    account: accountReducer,
    customer: customerReducer
})


const store = createStore(rootReducer);

// store.dispatch({type: "account/deposit", payload: 1000});
// store.dispatch({type: "account/withdraw", payload: 500});
// store.dispatch({type: "account/requestLoan", payload: {amount: 2000, purpose: "Car"}});
// console.log(store.getState());


// action creators
let deposit = (amount) => {
    return { type: "account/deposit", payload: amount }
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


store.dispatch(deposit(1000));
store.dispatch(withdraw(500));
store.dispatch(requestLoan(2000, "Car"));
console.log(store.getState());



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


store.dispatch(createCustomer("Jonas Schmedtmann", "24343434"));
store.dispatch(updateCustomer("Abdo Khaled"));
console.log(store.getState());