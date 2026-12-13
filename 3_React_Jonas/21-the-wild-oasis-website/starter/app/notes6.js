/*
server actions are async functions that run on the server allowing us to perform server mutations
    like database updates, sending emails, etc.
it can be used in both server and client components
they are defined by adding the "use server" directive at the top of the file or function

unlike the normal functions, server actions can be passed as props to client components
but the recommended way to make server actions is to put them in a separate file 
beginning with "use server"
and all functions exported from that file will be server actions


use server vs use client
use server is used for server actions not server components

use client is like a bridge from server to client components
use server is like a bridge from client to server components (API endpoints)


server actions can be called from 
- a form tag with the action attribute (server or client component)
- an event handler (client component only)
- useEffect (client component only)


updateProfileForm.js
in actions.js after we update the guest info in the DB
we should revalidate the cache for the guest info page to reflect the updated info
for a better user experience
by using the revalidatePath function from next/cache


to display a loading state while the server action (in a form) is being processed
we can use the useFormStatus hook from react
this hook must be used inside a component that is rendered inside a form 
not inside a component that simply contains a form

so for using it we created a Button component inside the UpdateProfileForm component
and used the useFormStatus hook inside it
this hook returns an object with a boolean property called pending
and then we rendered that Button component inside the form

*/
/*
deleteReservation.js
How to do display a loading state while a server action is not in a form?
using useTransition hook
useTransition allows us to mark some state updates as transitions
so this state will be updated in the background without blocking the UI

useTransition returns an array with two values
1- isPending: a boolean that indicates if the transition is in progress
2- startTransition: a function that we can use to wrap the state update 
that we want to mark as a transition
it takes a callback function as an argument
and we put the server action call inside that callback function



ReservationList.js
useOptimistic hook is used to create an optimistic UI update
it returns an array with two values
1- the current state while there is no async action in progress
2- a setter function that we can use to update the state optimistically

and it takes two arguments
1- the initial state
2- a function that returns the new state based on the current state
this function takes 2 arguments: the current state and the argument passed to the setter function

so we used it to optimistically remove the deleted booking from the UI
before the server action is completed
and if the server action fails we can revert back to the previous state



ReservationForm.js
we know the trick of using hidden input field to pass extra data to the server action
but if there are many fields, we can use the bind function to add these fields to server action
const onSubmit = createBooking.bind(null, newBookingData)
this will make the newBookingData the first argument of the createBooking function (not the formData)



Mission Accomplished 🏆
All Done, All Bossed 🥳

*/