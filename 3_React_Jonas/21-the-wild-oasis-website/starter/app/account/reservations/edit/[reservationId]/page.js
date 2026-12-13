import { editBooking } from "@/app/_lib/actions";
import { getBooking, getCabin } from "@/app/_lib/data-service";
import SubmitButton from "@/app/_components/SubmitButton";

export default async function Page({ params }) {

    const { reservationId } = await params;
    const booking = await getBooking(reservationId);
    const cabin = await getCabin(booking.cabinId);

    const maxCapacity = cabin.maxCapacity;

    return (
        <div>
            <h2 className="font-semibold text-2xl text-accent-400 mb-7">
                Edit Reservation #{reservationId}
            </h2>

            <form action={editBooking} className="bg-primary-900 py-8 px-12 text-lg flex gap-6 flex-col">
                <div className="space-y-2">
                    <label htmlFor="numGuests">How many guests?</label>
                    <select
                        name="numGuests"
                        id="numGuests"
                        className="px-5 py-3 border border-white bg-black w-full shadow-sm rounded-sm"
                        required
                    >
                        <option value="" key="">
                            Select number of guests...
                        </option>
                        {Array.from({ length: maxCapacity }, (_, i) => i + 1).map((x) => (
                            <option value={x} key={x}>
                                {x} {x === 1 ? "guest" : "guests"}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <label htmlFor="observations">
                        Anything we should know about your stay?
                    </label>
                    <textarea
                        name="observations"
                        className="px-5 py-3 border border-white w-full shadow-sm rounded-sm"
                    />
                </div>

                <input type="hidden" name="bookingId" value={booking.id} className="" />

                <div className="flex justify-end items-center gap-6">
                    <SubmitButton />
                </div>
            </form>
        </div>
    );
}

