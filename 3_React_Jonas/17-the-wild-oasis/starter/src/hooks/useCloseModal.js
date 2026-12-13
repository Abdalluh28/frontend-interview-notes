import React, { useEffect, useRef } from 'react'

export default function useCloseModal(close, listenCapturing = true) {

    const ref = useRef();

    useEffect(() => {

        let handleClick = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                close();
            }
        }

        document.addEventListener('click', handleClick, listenCapturing)

        return () => {
            document.removeEventListener('click', handleClick, listenCapturing)
        }
    }, [close, listenCapturing])


    return ref;
}
