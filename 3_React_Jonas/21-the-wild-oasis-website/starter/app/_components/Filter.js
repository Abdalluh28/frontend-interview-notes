'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React from 'react'

export default function Filter() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    let activeFilter = searchParams.get('capacity');

    let handleFilter = (filter) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('capacity', filter);
        router.replace(`${pathname}?${params.toString()}`);
    }


    return (
        <div className='flex gap-4 items-center'>

            <Button filter='all' handleFilter={handleFilter} activeFilter={activeFilter} >
                Show all
            </Button>
            <Button filter='small' handleFilter={handleFilter} activeFilter={activeFilter} >
                1 &mdash; 3 guests
            </Button>
            <Button filter='medium' handleFilter={handleFilter} activeFilter={activeFilter} >
                4 &mdash; 6 guests
            </Button>
            <Button filter='large' handleFilter={handleFilter} activeFilter={activeFilter} >
                7 &mdash; 12 guests
            </Button>

        </div>
    )
}


function Button({ filter, handleFilter, activeFilter, children }) {
    return (
        <button
            onClick={() => handleFilter(filter)}
            className={`p-2 hover:bg-primary-900 hover:text-primary-100 transition-colors cursor-pointer ${activeFilter === filter ? 'bg-[#1B2631]' : ''} `}>
            {children}
        </button>
    )
}