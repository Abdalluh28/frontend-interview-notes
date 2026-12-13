import React, { Suspense } from 'react'
import CabinList from '../_components/CabinList';
import TextExpander from '../_components/TextExpander';
import Filter from '../_components/Filter';
import ReservationReminder from '../_components/ReservationReminder';

export const revalidate = 3600; // revalidate this page every hour

export const metadata = {
    title: {
        template: '$s the wild oisis',
        default: 'Cabins Page'
    },
    description: 'This is the cabins page'
}

export default async function Page({ searchParams }) {

    let {capacity: filter} = await searchParams 
    if (!filter) filter = 'all';
    console.log(filter);

    return (
        <div>
            <h1 className="text-4xl mb-5 text-accent-400 font-medium">
                Our Luxury Cabins
            </h1>
            <p className="text-primary-200 text-lg mb-10">
                <TextExpander>
                    Cozy yet luxurious cabins, located right in the heart of the Italian
                    Dolomites. Imagine waking up to beautiful mountain views, spending your
                    days exploring the dark forests around, or just relaxing in your private
                    hot tub under the stars. Enjoy nature&#39;s beauty in your own little home
                    away from home. The perfect spot for a peaceful, calm vacation. Welcome
                    to paradise.
                </TextExpander>
            </p>

            <div className='flex justify-end mb-5'>
                <Filter />
            </div>

            <Suspense key={filter} fallback={<p className="text-primary-200">Loading cabins...</p>}>
                <CabinList filter={filter} />
                <ReservationReminder />
            </Suspense>
        </div>
    );
}
