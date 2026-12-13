/*
1. methods
usually we store all useForm methods inside a variable called methods

const methods = useForm({
    mode: "onChange",
})

then:
methods.register
methods.handleSubmit
methods.reset
methods.watch

or:

const { register, handleSubmit, reset, watch } = methods

commonly used with FormProvider

<FormProvider {...methods}>

methods can have mode property

mode:
- "onSubmit" (default)
- "onChange"
- "onBlur"
- "onTouched"
- "all"

onChange means validation runs immediately whenever field value changes
*/


/*
2. watch
used to watch the value of one or more form fields in real time
it re-renders the component whenever the watched value changes

const name = watch("name")
const allValues = watch()

very useful when:
- showing live preview
- enabling/disabling fields
- conditional rendering based on field values

example:
const hasDiscount = watch("hasDiscount")

{hasDiscount && (
    <Input type="number" {...register("discount")} />
)}
*/


/*
3. useWatch
similar to watch but more optimized
it watches specific fields without re-rendering the whole form

const price = useWatch({
    control,
    name: "price",
})

better for performance in large forms
*/


/*
4. getValues
returns the current form values without subscribing to updates

const values = getValues()
const price = getValues("price")

difference between watch and getValues:
watch -> subscribes to changes and re-renders
getValues -> gets current values instantly only when called

commonly used in custom validation

example:
validate: value =>
    value <= getValues().maxPrice || "discount cannot exceed price"
*/


/*
5. setValue
used to manually update the value of a form field

setValue("price", 100)

it also accepts options like:
setValue("price", 100, {
    shouldValidate: true,
    shouldDirty: true,
})

very useful when:
- auto filling fields
- updating values from API responses
- custom input components
- resetting specific fields only
*/


/*
6. trigger
used to manually trigger validation

await trigger("email")
await trigger()

returns true or false depending on validation result

very useful when:
- validating before moving to next step
- validating dependent fields
- multi-step forms
*/


/*
7. control
used with Controller component
needed when dealing with controlled components like:
- react-select
- custom UI libraries
- date pickers
- shadcn select

because these components don't work directly with register

const { control } = useForm()
*/


/*
8. Controller
wrapper component used to connect controlled components with react-hook-form

instead of:
<Input {...register("name")} />

we use:
<Controller
    name="status"
    control={control}
    render={({ field }) => (
        <Select
            onValueChange={field.onChange}
            value={field.value}
        />
    )}
/>

field contains:
- onChange
- onBlur
- value
- ref

very useful with custom components
*/


/*
9. FormProvider
used to share form methods across deeply nested components
instead of passing register, errors, etc as props manually

<FormProvider {...methods}>
    <MyForm />
</FormProvider>

then child components can access form methods using useFormContext()

very useful in large forms
*/


/*
10. useFormContext
used inside nested components to access form methods from FormProvider

const { register, formState } = useFormContext()

example:
<Input {...register("email")} />

avoids prop drilling
*/

/*
11. isDirty
used to check if the form has been modified

const { register, fromState: {errors, isDirty} } = useFrom()


if (isDirty) {
    //form has been modified, do something
}

*/