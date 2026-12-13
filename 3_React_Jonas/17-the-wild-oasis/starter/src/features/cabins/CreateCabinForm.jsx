import { useForm } from "react-hook-form";
import { useCreateCabin } from "./useCreateCabin";
import { useEditCabin } from "./useEditCabin";


import Input from "../../ui/Input";
import Form from "../../ui/Form";
import Button from "../../ui/Button";
import FileInput from "../../ui/FileInput";
import Textarea from "../../ui/Textarea";
import toast from "react-hot-toast";
import FormRow from "../../ui/FormRow";
import Spinner from "../../ui/Spinner";



function CreateCabinForm({ cabinToEdit = {}, onCloseModal }) {

    const { id: editId, ...editValues } = cabinToEdit;
    const isEdit = Boolean(editId);


    const { register, handleSubmit, reset, getValues, formState } = useForm({
        defaultValues: isEdit ? editValues : {}
    });
    const { errors } = formState;



    if (Object.keys(errors).length > 0) {
        console.log(errors);
    }

    const { createCabin, isCreating } = useCreateCabin();


    const { editCabin, isEditing } = useEditCabin()

    const isWorking = isCreating || isEditing;



    let onSubmitForm = (data) => {

        const image = typeof data.image === "string" ? data.image : data.image[0];


        if (isEdit) {
            editCabin({ cabinData: { ...data, image }, id: editId });
        } else {
            createCabin({ ...data, image }, {
                onSuccess: () => {
                    reset();
                    onCloseModal?.();
                }
            });
        }
    }

    let onError = (errors) => {
        const errorMessages = Object.values(errors).map(err => err.message);
        toast.error(errorMessages[0] || "Form validation failed");
    }

    return (
        <Form onSubmit={handleSubmit(onSubmitForm, onError)} type={onCloseModal ? "modal" : "regular"}>
            <FormRow label={"Cabin name"} error={errors?.name?.message}>
                <Input type="text" id="name" {...register("name", {
                    required: "Cabin name is required",
                    minLength: {
                        value: 3,
                        message: "Cabin name must be at least 3 characters long"
                    }
                })} />
            </FormRow>

            <FormRow label={"Maximum capacity"} error={errors?.maxCapacity?.message}>
                <Input type="number" id="maxCapacity" {...register("maxCapacity", {
                    required: "Maximum capacity is required",
                    min: {
                        value: 1,
                        message: "Capacity should be at least 1"
                    }
                })} />
            </FormRow>

            <FormRow label={"Regular price"} error={errors?.regularPrice?.message}>
                <Input type="number" id="regularPrice" {...register("regularPrice", {
                    required: "Regular price is required",
                    min: {
                        value: 1,
                        message: "Regular price should be at least 1"
                    }
                })} />
            </FormRow>

            <FormRow label={"Discount"} error={errors?.discount?.message}>
                <Input type="number" id="discount" defaultValue={0} {...register("discount", {
                    required: "Discount is required",
                    validate: (value) => value <= getValues().regularPrice - 1 || "Discount should be less than regular price",
                })} />
            </FormRow>

            <FormRow label={"Description"} error={errors?.description?.message}>
                <Textarea type="text" id="description" {...register("description", {
                    required: "Description is required",
                })} />
            </FormRow>



            <FormRow label={"Cabin image"} error={errors?.image?.message}>
                <FileInput id="image" accept="image/*" {...register("image", {
                    required: isEdit ? false : "Cabin image is required",
                })} />
            </FormRow>

            <FormRow>
                {/* type is an HTML attribute! */}
                <Button variation="secondary" type="reset"
                    onClick={() => onCloseModal?.()}>
                    Cancel
                </Button>
                <Button disabled={isWorking}>
                    {isWorking ? <Spinner /> : isEdit ? "Update cabin" : "Create new cabin"}
                </Button>
            </FormRow>
        </Form>
    );
}

export default CreateCabinForm;
