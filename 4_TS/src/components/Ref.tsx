import { useEffect, useRef } from "react";

const Ref = () => {
    const ref = useRef<HTMLInputElement>(null); 

    useEffect(() => {
        ref.current?.focus();
    }, [])

    return (
        <>
            <input ref={ref} />
        </>
    );
};

export default Ref;
