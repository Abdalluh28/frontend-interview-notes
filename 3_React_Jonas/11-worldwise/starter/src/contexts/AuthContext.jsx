import { act, Children, createContext, useContext, useReducer } from "react";

const AuthContext = createContext();

const FAKE_USER = {
    name: "Jack",
    email: "jack@example.com",
    password: "qwerty",
    avatar: "https://i.pravatar.cc/100?u=zz",
};

const initialState = {
    user: null,
    isAuth: false
}


const reducer = (state, action) => {
    switch (action.type) {
        case "login":
            return {
                ...state,
                user: action.payload,
                isAuth: true
            }
        case "logout": {
            return {
                ...state,
                user: null,
                isAuth: false
            }
        }
        default: {
            throw new Error("Unknown action: " + action.type)
        }
    }
}


const AuthProvider = ({ children }) => {

    const [{ user, isAuth }, dispatch] = useReducer(reducer, initialState)


    let login = (email, password) => {
        if (email === FAKE_USER.email && password === FAKE_USER.password) {
            dispatch({ type: 'login', payload: FAKE_USER })
        }
    }

    let logout = () => {
        dispatch({ type: 'logout' })
    }

    return <AuthContext.Provider
        value={{
            user,
            isAuth,
            login,
            logout
        }}>
        {children}
    </AuthContext.Provider>
}


const useAuth = () => {
    let context = useContext(AuthContext);

    if (context === undefined) {
        throw new Error("useAuth must be used within a AuthProvider");
    }

    return context;
}


export { AuthProvider, useAuth };