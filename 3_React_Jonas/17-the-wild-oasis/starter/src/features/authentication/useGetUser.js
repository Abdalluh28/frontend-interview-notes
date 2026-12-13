import { useQuery } from "@tanstack/react-query";
import { getUserApi } from "../../services/apiAuth";

export function useGetUser() {
    const { data, isLoading } = useQuery({
        queryKey: ['user'],
        queryFn: getUserApi
    })

    return { data, isLoading, isAuthenticated: data?.role === 'authenticated' };
}