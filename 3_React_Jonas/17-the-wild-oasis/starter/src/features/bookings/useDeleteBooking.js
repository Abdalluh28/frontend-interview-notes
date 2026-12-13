import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteBooking } from "../../services/apiBookings";
import toast from "react-hot-toast";

export function useDeleteBooking() {

    const queryClient = useQueryClient();

    const { mutate, isLoading } = useMutation({
        mutationFn: id => deleteBooking(id),
        onSuccess: () => {
            toast.success("Booking deleted successfully");

            queryClient.invalidateQueries({
                queryKey: ['bookings']
            })
        },
        onError: err => {
            toast.error(err.message || "Failed to delete booking");
        }
    })

    return { mutate, isLoading };

}