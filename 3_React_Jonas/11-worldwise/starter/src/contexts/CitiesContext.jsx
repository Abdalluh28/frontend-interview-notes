import { createContext, useContext, useEffect, useReducer, useState } from "react";

const CitiesContext = createContext();

const BASE_URL = 'http://localhost:9000';


const initialState = {
    cities: [],
    isLoading: false,
    currentCity: {},
    error: "",
}

const reducer = (state, action) => {
    switch (action.type) {
        case "loading":
            return {
                ...state,
                isLoading: true,
            }
        case "cities/loaded":
            return {
                ...state,
                isLoading: false,
                cities: action.payload,
            }
        case "city/loaded":
            return {
                ...state,
                isLoading: false,
                currentCity: action.payload,
            }
        case "city/created":
            return {
                ...state,
                isLoading: false,
                cities: [...state.cities, action.payload],
                currentCity: action.payload
            }
        case "city/deleted":
            return {
                ...state,
                isLoading: false,
                cities: state.cities.filter(city => city.id !== action.payload),
                currentCity: {}
            }
        case "rejected":
            return {
                ...state,
                isLoading: false,
                error: action.payload,
            }
        default:
            throw new Error("Unknown action type")
    }
}

const CitiesProvider = ({ children }) => {

    const [{ cities, isLoading, currentCity, error }, dispatch] = useReducer(reducer, initialState)


    useEffect(() => {
        let getCities = async () => {
            dispatch({ type: 'loading' })

            try {
                let res = await fetch(`${BASE_URL}/cities`);
                let data = await res.json();

                dispatch({ type: 'cities/loaded', payload: data })
            } catch {
                dispatch({ type: "rejected", payload: "There was an error loading cities..." })
            }
        }

        getCities();
    }, [])


    let getCurrentCity = async (id) => {

        if (Number(id) === currentCity.id) return

        dispatch({ type: 'loading' })
        try {
            let res = await fetch(`${BASE_URL}/cities/${id}`);
            let data = await res.json();
            dispatch({ type: "city/loaded", payload: data })
        } catch {
            dispatch({ type: "rejected", payload: "There was an error loading city..." })
        }
    }

    let createNewCity = async (newCity) => {
        dispatch({ type: 'loading' })
        try {
            let res = await fetch(`${BASE_URL}/cities`, {
                method: "POST",
                body: JSON.stringify(newCity),
                headers: {
                    "Content-Type": "application/json"
                }
            })
            let data = await res.json();
            dispatch({ type: 'city/created', payload: data })

        } catch {
            dispatch({ type: "rejected", payload: "There was an error creating the city..." })
        }
    }


    let deleteCity = async (id) => {
        dispatch({ type: 'loading' })

        try {
            await fetch(`${BASE_URL}/cities/${id}`, {
                method: "DELETE",
            })
            dispatch({ type: "city/deleted", payload: id })

        } catch {
            dispatch({ type: "rejected", payload: "There was an error deleting the city..." })
        }
    }


    return (
        <>
            <CitiesContext.Provider value={{
                cities,
                isLoading,
                currentCity,
                error,
                getCurrentCity,
                createNewCity,
                deleteCity,
            }} >
                {children}
            </CitiesContext.Provider>
        </>
    )

}

let useCities = () => {
    const context = useContext(CitiesContext);

    if (context === undefined) {
        throw new Error('useCities must be used within a CitiesProvider');
    }

    return context
}


export { CitiesProvider, useCities };