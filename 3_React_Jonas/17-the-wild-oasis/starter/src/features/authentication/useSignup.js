import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signupApi } from "../../services/apiAuth";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export function useSignup() {

    const queryClient = useQueryClient();
    const navigate = useNavigate();


    const { mutate, isLoading } = useMutation({
        mutationFn: ({ fullName, email, password }) => signupApi({ fullName, email, password }),
        onSuccess: (user) => {
            toast.success("Signup successful");
            queryClient.setQueryData(["user"], user.user);
            navigate("/dashboard", { replace: true });
        },
        onError: (error) => {
            toast.error(error.message || "Signup failed");
        }
    })

    return { mutate, isLoading };
}