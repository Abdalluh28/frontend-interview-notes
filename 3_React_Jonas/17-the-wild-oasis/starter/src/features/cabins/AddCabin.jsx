import CreateCabinForm from './CreateCabinForm'
import Button from '../../ui/Button';
import Modal from '../../ui/Modal';


// export default function AddCabin() {

//     const [isModalOpen, setIsModalOpen] = useState(false);

//     return (
//         <>
//             <Button onClick={() => setIsModalOpen(!isModalOpen)}>Add new cabin</Button>
//             {isModalOpen &&
//                 <Modal onClose={() => setIsModalOpen(false)}>
//                     <CreateCabinForm onCloseModal={() => setIsModalOpen(false)} />
//                 </Modal>}
//         </>
//     )
// }


export default function AddCabin() {
    return (
        <Modal>
            <Modal.Open opens="create-cabin-form">
                <Button>Add new cabin</Button>
            </Modal.Open>
            <Modal.Window name="create-cabin-form">
                <CreateCabinForm />
            </Modal.Window>
        </Modal>
    )
}
