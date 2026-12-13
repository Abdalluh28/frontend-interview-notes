import React from 'react'
import { auth } from '../_lib/auth'

export default async function page() {

    const session = await auth();


    return (
        <div>Welcome, {session.user.name.split(' ')[0]} </div>
    )
}
