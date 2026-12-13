import { useState } from "react";

type User = null | {
    name: string;
    email: string;
};

const User = () => {
    const [user, setUser] = useState<User>(null);

    /*
    we can use type assertion if we don't want to sit it to null
    type User = {
        name: string;
        email: string;
    }
    const [user, setUser] = useState<User>({} as User);
    
    */

    return (
        <>
            <button
                onClick={() =>
                    setUser({ name: "abdo", email: "RmDd9@example.com" })
                }
            >
                set user
            </button>
            <h1>user name: {user?.name} </h1>
            <h1>user email: {user?.email} </h1>
        </>
    );
};

export default User;
