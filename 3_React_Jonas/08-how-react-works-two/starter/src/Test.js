import React, { useEffect, useState } from 'react'

export default function Test() {

    const [result, setResult] = useState(0);
    const [inputValue, setInputValue] = useState(0);
    const [fromCurrency, setFromCurrency] = useState('USD');
    const [toCurrency, setToCurrency] = useState('USD');


    useEffect(() => {
        const fetchNewResult = async () => {
            let result = await fetch(`https://api.frankfurter.app/latest?amount=${inputValue}&from=${fromCurrency}&to=${toCurrency}`);
            let data = await result.json();
            if (data.rates) {
                setResult(data.rates[toCurrency]);
            }
        }


        fetchNewResult();


    },[fromCurrency, toCurrency, inputValue])



    return (
        <>
            <input type='text' value={inputValue} onChange={(e) => setInputValue(e.target.value)} />
            <select value={fromCurrency} onChange={(e) => setFromCurrency(e.target.value)}>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="INR">INR</option>
                <option value="CAD">CAD</option>
            </select>
            <select value={toCurrency} onChange={(e) => setToCurrency(e.target.value)}>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="INR">INR</option>
                <option value="CAD">CAD</option>
            </select>
            <p>{result}</p>
        </>
    )
}
