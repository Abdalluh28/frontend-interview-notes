'use client';

import React, { useState } from 'react'
import Image from 'next/image';

import logo from '@/public/logo.png'
import { updateGuest } from '../_lib/actions';
import { useFormStatus } from 'react-dom';

export default function UpdateProfileForm({ guest, children }) {

    const [count, setCount] = useState(0);


    const { fullName, email, nationality, nationalId, countryFlag } = guest;
    console.log(guest)

    return (
        <form action={updateGuest} className="bg-primary-900 py-8 px-12 text-lg flex gap-6 flex-col">
            <div className="space-y-2">
                <label>Full name</label>
                <input
                    disabled
                    defaultValue={fullName}
                    name='fullName'
                    className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm disabled:cursor-not-allowed disabled:bg-gray-600 disabled:text-gray-400"
                />
            </div>

            <div className="space-y-2">
                <label>Email address</label>
                <input
                    disabled
                    defaultValue={email}
                    name='email'
                    className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm disabled:cursor-not-allowed disabled:bg-gray-600 disabled:text-gray-400"
                />
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <label htmlFor="nationality">Where are you from?</label>
                    <div className="relative w-10 h-5">
                        <img
                            src={countryFlag}
                            alt="Country flag"
                            className="h-5 rounded-sm object-cover"
                        />
                    </div>
                </div>

                {children}
            </div>

            <div className="space-y-2">
                <label htmlFor="nationalId">National ID number</label>
                <input
                    defaultValue={nationalId}
                    name="nationalId"
                    className="px-5 py-3 bg-primary-200 text-primary-800 w-full shadow-sm rounded-sm border border-white "
                />
            </div>

            <input hidden name="guestId" defaultValue={guest.id} />

            <div className="flex justify-end items-center gap-6">
                <Button />
            </div>
        </form>
    )
}


function Button() {
    const { pending } = useFormStatus();

    return (
        <>
            <button className="bg-accent-500 px-8 py-4 text-primary-800 font-semibold hover:bg-accent-600 transition-all cursor-pointer">
                {pending ? 'Updating...' : 'Update profile'}
            </button>
        </>
    )
}