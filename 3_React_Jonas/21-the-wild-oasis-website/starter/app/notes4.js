/* section 35

as we learned before, the client components like A cannot import server components (B) 
but can render them as a child of a client component
and the parent server component (C) can import A and its children(the server component B)
here the dependency tree shows A and B as children of C
but the component tree shows B as a child of A which is a child of C

so note: once we start a client boundary, we can't go back to server boundary

so what if a server component like C renders a component like A , 
then a client component E renders A also?
it will be rendered as a server component in C and as a client component in E
remember that the "component" just means a blueprint


cabins.js
to pass data from a client component to a server component, we can use the URL
saving the data in the URL like the filter, then accessing it in the server component
by using the searchParams object (can be used in the page function only)
but it has to be async/await 
and passing this searchParams makes the component a dynamic server component not static anymore

filter.js
and to store the data in the URL, we can use URLSearchParams to edit the params object
and useRouter to navigate (like useNavigate in react router)
(router form next/navigation not next/router)

note that while the new data is fetching, no loader will be shown
so the suspense component must have a unique key for these situations
*/

/*
cabinId.js reservation.js
if we have multiple fetch requests, we can optimize it by using Promise.all
    const cabin = await getCabin(params.cabinId);
    const settings = await getSettings();
    const bookedDates = await getBookedDatesByCabinId(params.cabinId);
here settings will wait for the cabin and then the booked dates will wait for the settings
but we can use Promise.all to make them run in parallel

    const [cabin, settings, bookedDates] = await Promise.all([
        getCabin(params.cabinId),
        getSettings(),
        getBookedDatesByCabinId(params.cabinId),
    ])
this will make the requests run in parallel (the total time is the time of the longest request)

but we can even optimize it more by creating different components 
each one fetches the data it needs
and then these components can be streamed in when they become ready


ReservationContext.js
we can use the context API as before but only for the client components ofcourse

*/

/*
we can build API calls using the route handlers 
first, this is not important as it was in page router (next 13)
because now we have the server actions 

we use route handlers by making a file called route.js in folder does not have a page.js file
because the page.js return HTML 
and the route.js returns JSON data and we can't send both at the same time
these functions have access to the request object and another object containing the params
and they return a response object which contains the data and the status code

*/