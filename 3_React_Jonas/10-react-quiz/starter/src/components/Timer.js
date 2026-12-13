import React, { useEffect } from 'react'

export default function Timer({ secondsRemaining, dispatch }) {

    const mins = Math.floor(secondsRemaining / 60);
    const seconds = secondsRemaining % 60;

    useEffect(() => {
        const id = setInterval(() => {
            dispatch({ type: 'tick' })
        }, 1000)

        return () => clearInterval(id);


    }, [dispatch])


    return (
        <p className='timer'>
            <strong>
                {mins < 10 ? `0${mins}` : mins}:{seconds < 10 ? `0${seconds}` : seconds}
            </strong>
        </p>
    )
}
