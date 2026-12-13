/*
to implement the file-based routing: 
we need to create a folder for each route inside the app folder
and each folder must contain a page.js file that exports a React component
the name of the folder will be the name of the route

pages in next.js are server components by default which means they are rendered on the server
to change this, we can add 'use client' at the top of the file to make it a client component

if multiple "page.js" names will be confusing, we can change this in VSC, 
settings -> custom label -> add item like this: */
//  **/app/**/page.js and any value like PAGE ${dirname}


/*
we can use the Link component from next/link to navigate between pages


each next.js project must have a layout.js file inside the app folder
this file is used to define the layout of the application
it returns an HTML structure that wraps around all the pages in the app folder
we can define the metadata by exporting a metadata object, containing title and description


we can make a loader using a file named loading.js inside the route folder

*/

/* react server components

RSC are rendered on the server and sent to the client as HTML
this improves performance and SEO because they do not download any JS code to the client


we write frontend code next to backend code in a natural way that feels like regular React

but as mentioned, 
to make a component a client component, we need to add 'use client' at the top of the file
and then its children will also be client components
because the children are already in "server-client boundary",
which is a split point between server and client components

server components: 
- cannot use state, effects, hooks, or lifing state up
- can have props (from server or client components) 
but the props must be serializable (no functions, no class instances)
- the preferred way to fetch data 
- can import and render client components
- re-render when the URL changes


client components:
- can use state, effects, hooks, and lifing state up
- can have props (from server or client components)
- can import only client components, cannot import server components
- can render client components and server components if they are passed as props
- re-render when the state or props change

import is the code we can pull into a component
render is the code we return from a component


*/


/*
server side rendering (SSR) VS react server components (RSC) 

SSR means take this component tree, render it as HTML, and send it to the client
send also the JS code to make it interactive on the client

RSC is NOT SSR, RSC does not replace SSR, they usually work together in a framework like next.js


both client and server components are initially rendered on the server,
after that, client components are hydrated on the client to make them interactive,
then the server components only run on the actual web server
and the client components only run in the actual web browser


*/