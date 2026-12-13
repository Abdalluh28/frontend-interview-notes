import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { updateSetting } from "../../services/apiSettings";


export function useEditSettings() {

    const queryClient = useQueryClient();

    const { mutate: editSettings, isLoading: isEditing } = useMutation({
        mutationFn: (settingsData) => updateSetting(settingsData),
        onSuccess: () => {
            toast.success("Settings successfully edited");
            queryClient.invalidateQueries({
                queryKey: ['settings']
            })

        },
        onError: (error) => {
            toast.error(error.message || "Settings could not be edited");
        }
    })

    return { editSettings, isEditing };
}