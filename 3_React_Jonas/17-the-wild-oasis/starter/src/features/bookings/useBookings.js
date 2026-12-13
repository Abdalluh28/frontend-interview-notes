import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getBookings } from "../../services/apiBookings";
import { useSearchParams } from "react-router-dom";
import { PAGE_SIZE } from "../../utils/constants";

export function useBookings() {

    const queryClient = useQueryClient();
    const [searchParams] = useSearchParams();
    const status = searchParams.get("status") || "all";
    const sortBy = searchParams.get("sortBy") || "startDate-asc";
    const currentPage = Number(searchParams.get('currentPage')) || 1;

    let filter = !status || status === "all" ? null : { filed: "status", value: status, method: "gte" };

    const { data, isLoading } = useQuery({
        queryKey: ['bookings', filter, sortBy, currentPage],
        queryFn: () => getBookings({ filter, sortBy, currentPage }),
    })

    const bookings = data?.data;
    const count = data?.count;

    const pageCount = Math.ceil(count / PAGE_SIZE);

    // Prefetching for the next and previous page, except for the first page and the last page
    if (currentPage < pageCount) {
        queryClient.prefetchQuery({
            queryKey: ['bookings', filter, sortBy, currentPage + 1],
            queryFn: () => getBookings({ filter, sortBy, currentPage: currentPage + 1 }),
        })
    }

    if (currentPage > 1) {
        queryClient.prefetchQuery({
            queryKey: ['bookings', filter, sortBy, currentPage - 1],
            queryFn: () => getBookings({ filter, sortBy, currentPage: currentPage - 1 }),
        })
    }

    return { bookings, count, isLoading }
}