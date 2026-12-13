'use client';

import { createContext, useContext, useState } from "react";


let ReservationContext = createContext(null);

let initialState = { from: null, to: null };

function ReservationProvider({ children }) {

    const [range, setRange] = useState(initialState);
    const resetRange = () => setRange(initialState);

    return (
        <ReservationContext.Provider value={{ range, setRange, resetRange }}>
            {children}
        </ReservationContext.Provider>
    )
}


function useReservation() {
    const context = useContext(ReservationContext);
    if (context === undefined) {
        throw new Error('useReservation must be used within a ReservationProvider');
    }
    return context;
}

export { ReservationProvider, useReservation }