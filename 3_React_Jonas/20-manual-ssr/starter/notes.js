/* client side rendering vs server side rendering

client side rendering: 
- HTML is generated in the browser using JavaScript
- initial load time is slower because: 
    - the browser has to download the entire JavaScript bundle before it can render the page
    - the data is fetched after the components mount
- highly interactive pages: all the code had already been downloaded to the browser
- SEO can be a problematic: beacuse the content is not rerendered until the JavaScript is executed
    therefore search engines might find a blank page
- SPA (single page applications): social media, dashboards, web apps hidden behind a login
    when interactivity is essential


server side rendering:
- HTML is generated on the server and sent to the browser
- initial load time is faster because:
    - less JavaScript needs to be downloaded
    - the data is fetched before the components are rendered
- less interactive pages: the server does most of the work
- better for SEO: search engines can easily index the HTML content
- content-driven websites: blogs, news sites, e-commerce sites, when SEO is essential


two types of server side rendering:
1. static site generation (SSG): the HTML is generated at build time

2. dynamic server rendering: the HTML is generated on each request


*/


/* Hydration 

- the process of attaching event listeners that were lost when the HTML was rendered on the server

rendering HTML on the server will remove the interactivity of the page and generate the markup itself
because the event listeners are not attached to the HTML elements
so we add them back in the browser using the hydration

hydration comes from watering the 'dry' HTML with JavaScript to make it interactive again

*/


/*
what is Next.js?
- a React framework that enables server side rendering and static site generation

the 4 main features of Next.js:
1. server side rendering (SSR) dynamic and static rendering
2. file-based routing
3. data fetching on server components and mutations on the server actions 
4. optimizations like for performance, SEO, images, fonts, and more 


there are 2 main routing systems in Next.js:
1. App Router (new in Next.js 13)
2. pages router (legacy)


the app router:
- implements React's full stack architecture like server components and server actions, suspense, etc.
- more advanced routing features like parrallel routes, intercepting routes, etc.
- easy fetching with fetch() (unlike pages router, we must use getServerSideProps or getStaticProps)
- caching is very aggressive and confusing (anything have some cons)

*/