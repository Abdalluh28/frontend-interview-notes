import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createEditCabin } from "../../services/apiCabins";
import toast from "react-hot-toast";


export function useEditCabin() {

    const queryClient = useQueryClient();

    const { mutate: editCabin, isLoading: isEditing } = useMutation({
        mutationFn: ({ cabinData, id }) => createEditCabin(cabinData, id),
        onSuccess: () => {
            toast.success("Cabin successfully edited");
            queryClient.invalidateQueries({
                queryKey: ['cabins']
            })
            
        },
        onError: (error) => {
            toast.error(error.message || "Cabin could not be edited");
        }
    })

    return { editCabin, isEditing };
}