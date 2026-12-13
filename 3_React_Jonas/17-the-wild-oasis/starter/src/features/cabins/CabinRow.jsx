import CreateCabinForm from "./CreateCabinForm";
import { useDeleteCabin } from "./useDeleteCabin";

import styled from "styled-components";
import Button from "../../ui/Button";
import { formatCurrency } from "../../utils/helpers";
import { HiSquare2Stack } from "react-icons/hi2";
import { HiPencil, HiTrash } from "react-icons/hi";
import { useCreateCabin } from "./useCreateCabin";
import Modal from "../../ui/Modal";
import ConfirmDelete from "../../ui/ConfirmDelete";
import Table from "../../ui/Table";
import Menus from "../../ui/Menus";


const TableRow = styled.div`
  display: grid;
  grid-template-columns: 0.6fr 1.8fr 2.2fr 1fr 1fr 1fr;
  column-gap: 2.4rem;
  align-items: center;
  padding: 1.4rem 2.4rem;

  &:not(:last-child) {
    border-bottom: 1px solid var(--color-grey-100);
  }
`;

const Img = styled.img`
  display: block;
  width: 6.4rem;
  aspect-ratio: 3 / 2;
  object-fit: cover;
  object-position: center;
  transform: scale(1.5) translateX(-7px);
`;

const Cabin = styled.div`
  font-size: 1.6rem;
  font-weight: 600;
  color: var(--color-grey-600);
  font-family: "Sono";
`;

const Price = styled.div`
  font-family: "Sono";
  font-weight: 600;
`;

const Discount = styled.div`
  font-family: "Sono";
  font-weight: 500;
  color: var(--color-green-700);
`;


export default function CabinRow({ cabin }) {


    const { id: cabinId, name, maxCapacity, regularPrice, discount, image } = cabin;
    const { createCabin } = useCreateCabin();

    const handleDuplicate = () => {
        createCabin({
            name: `Copy of ${name}`,
            maxCapacity,
            regularPrice,
            discount,
            image
        })
    }


    const { deleteCabin, isPending } = useDeleteCabin();


    return (
        <>
            <Table.Row>
                <Img src={image} />
                <Cabin>{name}</Cabin>
                <div>Fits up to {maxCapacity} guests</div>
                <Price>{formatCurrency(regularPrice)}</Price>
                <Discount>{discount}%</Discount>
                <div style={{ display: "flex", gap: "0.4rem" }}>
                    <Modal>
                        <Menus.Menu>
                            <Menus.Toggle id={cabinId} />

                            <Menus.List id={cabinId}>
                                <Menus.Button onClick={handleDuplicate}>
                                    <HiSquare2Stack />
                                    Duplicate
                                </Menus.Button>

                                <Modal.Open opens='edit'>
                                    <Menus.Button>
                                        <HiPencil />
                                        Edit
                                    </Menus.Button>
                                </Modal.Open>


                                <Modal.Open opens='delete'>
                                    <Menus.Button>
                                        <HiTrash />
                                        Delete
                                    </Menus.Button>
                                </Modal.Open>
                            </Menus.List>

                            <Modal.Window name='edit'>
                                <CreateCabinForm cabinToEdit={cabin} />
                            </Modal.Window>


                            <Modal.Window name='delete'>
                                <ConfirmDelete
                                    resourceName='cabins'
                                    disabled={isPending}
                                    onConfirm={() => deleteCabin(cabinId)}
                                />
                            </Modal.Window>
                        </Menus.Menu>
                    </Modal>
                </div>
            </Table.Row>
        </>
    )
}
