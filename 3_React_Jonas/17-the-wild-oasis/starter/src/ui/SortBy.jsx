import React from 'react'
import Select from './Select'
import { useSearchParams } from 'react-router-dom';

export default function SortBy({ options, ...props }) {

    const [searchParams, setSearchParams] = useSearchParams();

    let handleSelect = e => {
        searchParams.set('sortBy', e.target.value);
        setSearchParams(searchParams);
    }


    return (
        <Select options={options} onChange={handleSelect} {...props} />
    )
}
