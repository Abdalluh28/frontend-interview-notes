import React from 'react'
import TableOperations from '../../ui/TableOperations'
import Filter from '../../ui/Filter'
import SortBy from '../../ui/SortBy'

export default function CreateCabinOperations() {
    return (
        <TableOperations>
            <Filter filterField={'discount'} options={[
                { value: 'all', label: 'All' },
                { value: 'no-discount', label: 'No discount' },
                { value: 'with-discount', label: 'With discount' },
            ]} />

            <SortBy options={[
                { value: 'name-asc', label: 'Sort by name (A-Z)' },
                { value: 'name-desc', label: 'Sort by name (Z-A)' },
                { value: 'regularPrice-asc', label: 'Sort by price (low to high)' },
                { value: 'regularPrice-desc', label: 'Sort by price (high to low)' },
                { value: 'maxCapacity-asc', label: 'Sort by capacity (low first)' },
                { value: 'maxCapacity-desc', label: 'Sort by capacity (high first)' },
            ]} type={'white'} />
        </TableOperations>
    )
}
