/*
we can prevent any folder from being a route by naming it with _ at the beginning
for example, _components, _helpers, _lib, etc.

we should import the global CSS file in the layout.js file to allow tailwind to work

we can change the title and metadata of each page by exporting a metadata object from the page file
and we can define the title as cabins / the wild oisis by: 
title: '%s / the wild oisis' which will replace %s with the page title
and to change the image next to the title, we can use an image called icon.png in the app folder

layout.js:
we can use any google font by importing it from next/font/google
then use its className in the body tag


to optimize the images, we can use the Image component from next/image
it requires height and width props to optimize the image size
and it also requires alt prop for accessibility and SEO
and it automatically lazy loads the images that are not in the viewport

we can also import the image itself as a variable and use it in the src prop
without the height and width props (but this will not optimize the image size)
with this way, we can define the quality of the image like src and alt props

we can use fill prop to make the image cover the entire parent element
but for responsivness we need to set the parent element to position: relative and give it aspect-ratio 
and object-cover to make the image cover the entire area without stretching

with this second way of importing the image, we can use placeholder="blur" prop
to show a blurred version of the image while it's loading

the fill can be used with any way of importing the image

when we want to use an external url for the image, we should add this url to the next.config.js file
*/


/*

local env variables are not accessible from the browser
they are only accessible from the server
unless we prefix them with NEXT_PUBLIC_
for example, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_KEY are accessible from the browser

we will use the serivce role key to have full access to the database not the public anon key
so we don't worry about the RLS 


cabins/page.js:
with the server component, we can fetch the data directly in the component using async/await
without using useEffect or useQuery


we can make a special loader using a file named loading.js inside the route folder


what is react suspense? 
it is a built-in component that allows us to catch/isolte the components that are not ready yet
and show a loading indicator while the data is being fetched

what causes a component to be suspended?
- fetching data 
- loading code (lazy loading)

the fallback will not be shown if the suspense trigger is wrapped in a transition component
so we use a unique key to force the fallback to be shown
more about transition components later

so to use suspense, we wrap the component that is not ready yet with the Suspense component
and provide a fallback prop with the loading indicator
*/


/*
for applying dynamic routes like cabins/[id], 
we create a folder with the name of the dynamic segment between square brackets
[cabinId] inside the cabins folder
and this page.js will have access to the params object

to generate the metadata dynamically, we can export a function named generateMetadata
and this function will receive the params object also and return the metadata object


to handle rendering errors, we can create a file named error.js inside the route folder
but it must be a client component
and it will take two parameters: error and reset (a function to reset the error state)

other errors (like callbacks errors) can be handled by other ways

but also this error.js will not catch errors in the root layout
it needs a file called global-error.js 

also not found pages can be handled by creating a file named not-found.js
if we want to call it programmatically, we can use the notFound() function from next/navigation
like in getCabin function in data-service.js
*/