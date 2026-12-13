import { getBookedDatesByCabinId, getCabin } from "@/app/_lib/data-service";

export async function GET(request, { params }) {
    const { cabinId } = params;

    try {
        const [cabin, bookedDates] = await Promise.all([
            getCabin(cabinId),
            getBookedDatesByCabinId(cabinId),
        ])

        return new Response(JSON.stringify({ cabin, bookedDates }), { status: 200 })
    } catch (error) {
        return new Response(JSON.stringify({ message: 'Could not get cabin' }), { status: 500 })
    }

}