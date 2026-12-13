import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCurrentUser } from "../../services/apiAuth";
import toast from "react-hot-toast";

export function useUpdateUser() {

    let queryClient = useQueryClient();


    const { mutate, isLoading } = useMutation({
        mutationFn: (user) => updateCurrentUser(user),
        onSuccess: (user) => {
            toast.success("User updated successfully");
            queryClient.setQueryData(["user"], user.user);
        },
        onError: (error) => {
            toast.error(error.message || "Failed to update user");
        }
    })

    return { mutate, isLoading };
}