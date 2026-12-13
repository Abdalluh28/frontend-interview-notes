import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateBooking } from "../../services/apiBookings";
import toast from "react-hot-toast";

export function useCheckout() {

    const queryClient = useQueryClient();


    const { mutate, isLoading } = useMutation({
        mutationFn: (bookingId) => updateBooking(bookingId, {
            status: "checked-out",
        }),
        onSuccess: () => {
            toast.success("Booking successfully checked in");
            queryClient.invalidateQueries({
                active: true
            })
        },
        onError: (error) => {
            toast.error(error.message || "Booking could not be checked in");
        }
    })

    return { mutate, isLoading };
}