import React, { useEffect } from 'react'
import { useNavigate } from "react-router-dom";
import { useGetUser } from "../features/authentication/useGetUser";
import Spinner from "./Spinner";


export default function ProtectedRoute({ children }) {

    const { isLoading, isAuthenticated } = useGetUser();
    const navigate = useNavigate();


    useEffect(() => {
        if (!isAuthenticated && !isLoading) {
            navigate("/login", { replace: true });
        }
    }, [isAuthenticated, isLoading, navigate]);


    if (isLoading) return <Spinner />

    return children
}
