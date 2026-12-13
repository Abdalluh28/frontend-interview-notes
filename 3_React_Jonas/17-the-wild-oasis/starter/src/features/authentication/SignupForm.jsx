import { useForm } from "react-hook-form";
import Button from "../../ui/Button";
import Form from "../../ui/Form";
import FormRow from "../../ui/FormRow";
import Input from "../../ui/Input";
import { useSignup } from "./useSignup";

// Email regex: /\S+@\S+\.\S+/

function SignupForm() {

    const { mutate: signup } = useSignup();
    const { register, formState, getValues, handleSubmit, reset } = useForm();
    const { errors } = formState;


    let onSubmit = ({ fullName, email, password }) => {
        if (password !== getValues().passwordConfirm) return;
        signup({ fullName, email, password }, {
            onSettled: () => reset()
        });
    }

    return (
        <Form onSubmit={handleSubmit(onSubmit)}>
            <FormRow label="Full name" error={errors?.fullName?.message}>
                <Input type="text" id="fullName" {...register("fullName", {
                    required: "the full name is required",
                })} />
            </FormRow>

            <FormRow label="Email address" error={errors?.email?.message}>
                <Input type="email" id="email" {...register("email", {
                    required: "the email is required",
                    pattern: {
                        value: /\S+@\S+\.\S+/,
                        message: "provide a valid email address",
                    }
                })} />
            </FormRow>

            <FormRow label="Password (min 8 characters)" error={errors?.password?.message}>
                <Input type="password" id="password" {...register("password", {
                    required: "the password is required",
                    minLength: {
                        value: 8,
                        message: "Password needs a minimum of 8 characters",
                    }
                })} />
            </FormRow>

            <FormRow label="Repeat password" error={errors?.passwordConfirm?.message}>
                <Input type="password" id="passwordConfirm" {...register("passwordConfirm", {
                    required: "the confirm password is required",
                    validate: (value) => value === getValues().password || "Passwords need to match",
                })} />
            </FormRow>

            <FormRow>
                {/* type is an HTML attribute! */}
                <Button variation="secondary" type="reset">
                    Cancel
                </Button>
                <Button>Create new user</Button>
            </FormRow>
        </Form>
    );
}

export default SignupForm;
