'use server';

import { revalidatePath } from "next/cache";
import { signIn, signOut, auth } from "./auth";
import supabase from "./supabase";
import { getBookings } from "./data-service";
import { redirect } from "next/navigation";



export async function signInAction() {
    await signIn('google', { redirectTo: '/account' });
}


export async function signOutAction() {
    await signOut({ redirectTo: '/' });
}


export async function updateGuest(formData) {
    const session = await auth();
    if (!session) throw new Error('Not authenticated');

    const nationalId = formData.get('nationalId');
    const [nationality, countryFlag] = formData.get('nationality').split('%');

    // regix for nationalId validation
    const nationalIdRegex = /^[a-zA-Z0-9]{6,12}$/;
    if (!nationalIdRegex.test(nationalId)) {
        throw new Error('Invalid National ID format. It should be 6-12 alphanumeric characters.');
    }


    const updatedData = {
        nationalId,
        nationality,
        countryFlag
    };

    const { data, error } = await supabase
        .from('guests')
        .update(updatedData)
        .eq('id', session.user.guestId)

    if (error) {
        throw new Error('Guest could not be updated');
    }

    revalidatePath('/account/profile');
}


export async function createBooking(bookingData, formData) {
    const session = await auth();
    if (!session) throw new Error('Not authenticated');

    const newBooking = {
        ...bookingData,
        guestId: session.user.guestId,
        numGuests: Number(formData.get('numGuests')),
        observations: formData.get('observations') || null,
    }

    const { data, error } = await supabase
        .from('bookings')
        .insert([newBooking])
        // So that the newly created object gets returned!
        .select()
        .single();

    if (error) {
        console.error(error);
        throw new Error('Booking could not be created');
    }

    revalidatePath('/cabins');
    revalidatePath(`/cabins/${bookingData.cabinId}`);
    redirect('/cabins');

}


export async function deleteBooking(bookingId) {
    const session = await auth();
    if (!session) throw new Error('Not authenticated');

    // check if the booking belongs to the logged-in user
    const bookings = await getBookings(session.user.guestId);
    const bookingIds = bookings.map(booking => booking.id);
    if (!bookingIds.includes(bookingId)) {
        throw new Error('You are not authorized to delete this booking');
    }

    const { data, error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', bookingId)

    if (error) {
        throw new Error('Booking could not be deleted');
    }

    revalidatePath('/account/reservations');
}


export async function editBooking(formData) {

    // check if user is authenticated
    const session = await auth();
    if (!session) throw new Error('Not authenticated');

    const bookingId = Number(formData.get('bookingId'))


    // check if the booking belongs to the logged-in user
    const bookings = await getBookings(session.user.guestId);
    const bookingIds = bookings.map(booking => booking.id);
    if (!bookingIds.includes(bookingId)) {
        throw new Error('You are not authorized to edit this booking');
    }

    const updatedFields = {
        numGuests: Number(formData.get('numGuests')),
        observations: formData.get('observations')
    }

    const { error } = await supabase
        .from('bookings')
        .update(updatedFields)
        .eq('id', bookingId)

    if (error) {
        console.error(error);
        throw new Error('Booking could not be updated');
    }

    revalidatePath('/account/reservations');
    revalidatePath(`/account/reservations/edit/${bookingId}`);
    redirect('/account/reservations');
}

