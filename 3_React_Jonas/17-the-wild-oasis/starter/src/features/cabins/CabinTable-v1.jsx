import { useCabins } from "./useCabins";


import styled from "styled-components";
import Spinner from "../../ui/Spinner";
import CabinRow from "./CabinRow";
import Table from "../../ui/Table";
import Menus from "../../ui/Menus";
import { useSearchParams } from "react-router-dom";



const TableHeader = styled.header`
  display: grid;
  grid-template-columns: 0.6fr 1.8fr 2.2fr 1fr 1fr 1fr;
  column-gap: 2.4rem;
  align-items: center;

  background-color: var(--color-grey-50);
  border-bottom: 1px solid var(--color-grey-100);
  text-transform: uppercase;
  letter-spacing: 0.4px;
  font-weight: 600;
  color: var(--color-grey-600);
  padding: 1.6rem 2.4rem;
`;


export default function CabinTable() {

    const { isLoading, cabins } = useCabins();
    const [searchParams] = useSearchParams();
    const discount = searchParams.get("discount") || "all";
    const sortBy = searchParams.get("sortBy") || "name-asc";

    let filteredCabins = cabins

    if (discount === "no-discount") {
        filteredCabins = cabins?.filter(cabin => cabin.discount === 0);
    }

    if (discount === "with-discount") {
        filteredCabins = cabins?.filter(cabin => cabin.discount > 0);
    }

    switch (sortBy) {
        case "name-asc":
            filteredCabins?.sort((a, b) => a.name.localeCompare(b.name));
            break;

        case "name-desc":
            filteredCabins?.sort((a, b) => b.name.localeCompare(a.name));
            break;

        case "regularPrice-asc":
            filteredCabins?.sort((a, b) => a.regularPrice - b.regularPrice);
            break;

        case "regularPrice-desc":
            filteredCabins?.sort((a, b) => b.regularPrice - a.regularPrice);
            break;

        case "maxCapacity-asc":
            filteredCabins?.sort((a, b) => a.maxCapacity - b.maxCapacity);
            break;

        case "maxCapacity-desc":
            filteredCabins?.sort((a, b) => b.maxCapacity - a.maxCapacity);
            break;
    }


    if (isLoading) {
        return <Spinner />
    }

    return (
        <Menus>
            <Table columns="0.6fr 1.8fr 2.2fr 1fr 1fr 1fr">
                <Table.Header>
                    <div></div>
                    <div>Cabin</div>
                    <div>Capacity</div>
                    <div>Price</div>
                    <div>Discount</div>
                </Table.Header>
                <Table.Body data={filteredCabins} render={cabin => <CabinRow key={cabin.id} cabin={cabin} />} />
            </Table>
        </Menus>
    )
}
