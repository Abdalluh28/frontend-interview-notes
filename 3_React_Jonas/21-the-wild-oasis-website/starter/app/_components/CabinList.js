import React from 'react'
import CabinCard from './CabinCard'
import { getCabins } from '../_lib/data-service';

export default async function CabinList({ filter }) {
    const cabins = await getCabins();


    let displayedCabins;
    if (filter === 'all') {
        displayedCabins = cabins;
    } else if (filter === 'small') {
        displayedCabins = cabins.filter((cabin) => cabin.maxCapacity <= 3);
    } else if (filter === 'medium') {
        displayedCabins = cabins.filter((cabin) => cabin.maxCapacity <= 6 && cabin.maxCapacity > 3);
    } else if (filter === 'large') {
        displayedCabins = cabins.filter((cabin) => cabin.maxCapacity > 6);
    }


    return (
        <div>
            {displayedCabins.length > 0 && (
                <div className="grid sm:grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 xl:gap-14">
                    {displayedCabins.map((cabin) => (
                        <CabinCard cabin={cabin} key={cabin.id} />
                    ))}
                </div>
            )}
        </div>
    )
}
