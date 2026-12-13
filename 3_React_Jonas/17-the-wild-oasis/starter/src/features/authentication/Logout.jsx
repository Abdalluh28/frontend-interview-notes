import React from 'react'
import { HiArrowRightOnRectangle } from 'react-icons/hi2'
import ButtonIcon from '../../ui/ButtonIcon'
import { useLogout } from './useLogout';
import Spinner from '../../ui/Spinner';

export default function Logout() {

    const {mutate: logout, isLoading} = useLogout();
    

    return (
        <ButtonIcon onClick={() => logout()} disabled={isLoading}>
            {isLoading ? <Spinner /> : <HiArrowRightOnRectangle />}
        </ButtonIcon>
    )
}
