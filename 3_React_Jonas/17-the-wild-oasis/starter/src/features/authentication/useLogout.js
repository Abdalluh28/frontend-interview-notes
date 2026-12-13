import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logoutApi } from "../../services/apiAuth";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export function useLogout() {


    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const {mutate, isLoading} = useMutation({
        mutationFn: () => logoutApi(),
        onSuccess: () => {
            toast.success("Logout successful");
            queryClient.removeQueries(['user']);
            navigate("/login", {replace: true});
        },
        onError: (error) => {
            toast.error(error.message || "Logout failed");
        }
    })

    return {mutate, isLoading};
}