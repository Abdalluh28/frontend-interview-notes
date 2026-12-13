/*
we can use react-hot-toast library to show notifications
we initialize it in App.jsx <Toaster />
it takes some parameters like position, gutter(space between the top of the screen and the toast), 
toastOptions, etc.

*/


/* createCabinForm.jsx
we will use react-hook-form library to create forms
using useForm hook, it provides many functions to handle form state, validation, and submission
like register, handleSubmit, formState, reset, etc.

for each form field, we use the register function to register the input
it takes an object with the name of the field and other options like required, minLength, etc.
each filed in these options can have a validation error message
we can also use validation schema with libraries like Yup or Zod
it will provide onChange, onBlur, etc to this input field

we use it like this: <Input type="text" id="name" {...register("name")} />
because the register function returns an object with the onChange, onBlur, etc functions
so we spread it to the input field

when submitting the form, we pass the handleSubmit function to the onSubmit event of the form
the handleSubmit function takes a event handler function that will be called with the form data
<Form onSubmit={handleSubmit(onSubmitForm)}>
handleSubmit will call the onSubmitForm function with the form data

we can use useMutation hook to handle the form submission
mutationFn: createCabin 
is the same as 
mutationFn: newCabin => createCabin(newCabin)
because it will pass the data to the createCabin function automatically


after the mutation is successful, we can use the reset function from useForm to reset the form fields

the handleSubmit function have another parameter called onError
that will be called if the form validation fails 

so what is the difference between onError in the handleSubmit function
and onError in the useMutation hook?
onError in the handleSubmit function is for form validation errors
onError in the useMutation hook is for API errors
so we can use both to handle different types of errors


we can also use the formState object from the useForm hook to get the errors of the form
this is the same for the onError in handleSubmit, deals with form validation errors


in the register function, we can use a custom validation function called validate
it is a function that takes the value of the input 
and we can compare it with other inputs by getting other values from getValues()
getValues() is a function from useForm hook that returns an object with all the form values


there are more properties in react-hook-form library:

1. methods
2. watch
3. useWatch
4. getValues
5. setValue
6. trigger
7. control
8. Controller
9. FormProvider
10. useFormContext
see notes7
*/

/*
when dealing with input files, we can specify that is a file input using the styled component
by using attrs attribute, styled.input.attrs({type : 'file' }) `
    margin: 1rem 0;
`
like FileInput.jsx


*/


/* edit a cabin
if we pass the cabin to the createFrom and want to auto fill the form, 
we can use the defaultValues option in the useForm hook

for creating a new row in the supabse, the insert function will not return the data immediately
so if we want to use the data immediately, we can use .select().single() on this insert method
like createCabin in apiCabins.js


in mutationFn in React Query, we can pass only one element to the mutationFn
so we can't do this: 
mutationFn: (cabinData, id) => createCabin(cabinData, id);
but we can do this: 
mutationFn: ({ cabinData, id }) => createCabin(cabinData, id);

*/


/*
when refactoring the code, we need the reset() function in the useCreateCabin hook
but it is coming from the useForm hook
so how to get it? 
React Query allows us to use the onSuccess function in the mutation function
the mutation function has a second object parameter has access to the onSuccess function


*/