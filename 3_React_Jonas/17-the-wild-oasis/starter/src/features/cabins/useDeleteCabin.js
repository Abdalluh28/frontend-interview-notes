import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteCabin as deleteCabinApi } from "../../services/apiCabins";
import toast from "react-hot-toast";

export function useDeleteCabin() {

    const queryClient = useQueryClient();

    const { mutate: deleteCabin, isPending: isDeleting } = useMutation({
        mutationFn: id => deleteCabinApi(id),
        onSuccess: () => {
            toast.success("Cabin deleted successfully")

            // Optionally, you can refetch the cabins or update the state
            queryClient.invalidateQueries({
                queryKey: ['cabins']
            })
        },
        onError: err => {
            toast.error(err.message || "Failed to delete cabin");
        }
    })

    return { deleteCabin, isDeleting };
}