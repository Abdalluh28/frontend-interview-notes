import React, { useReducer } from 'react'


const initialState = {
    testData: [],
    status: 'loading', // 'loading', 'error', 'ready', 'active', 'finished'
}

const reducer = (state, action) => {
    switch (action.type) {
        case "setTestData":
            return { ...state, testData: action.payload, status: 'ready' }
        case "dataFailed":
            return { ...state, status: 'error' }
        default:
            throw new Error('Unknown action type');
    }
}


export default function Test() {


    const [{ testData, status }, dispatch] = useReducer(reducer, initialState);

    const handleClik = () => {
        dispatch({
            type: "setTestData",
            payload: ['data1', 'data2', 'data3']
        })
    }

    return (
        <div>
            <button onClick={handleClik}>Test</button>
        </div>
    )
}
