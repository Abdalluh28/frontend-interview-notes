import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateBooking } from "../../services/apiBookings";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

export function useCheckin() {

    const { bookingId } = useParams();
    const queryClient = useQueryClient();
    const navigate = useNavigate();


    const { mutate, isLoading } = useMutation({
        mutationFn: (breakfast) => updateBooking(bookingId, {
            status: "checked-in",
            isPaid: true,
            ...breakfast
        }),
        onSuccess: () => {
            toast.success("Booking successfully checked in");
            queryClient.invalidateQueries({
                active: true
            })
            navigate("/")
        },
        onError: (error) => {
            toast.error(error.message || "Booking could not be checked in");
        }
    })

    return { mutate, isLoading };
}