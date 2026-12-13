/*
static vs dynamic rendering

next.js renders pages with split-by-routes way
which means that each route can be either static or dynamic (not the whole app)

- static rendering: the HTML is generated at build time and will be reused on each request
it is great when the data is not changing often (e.g. blog posts, product pages, etc.)

- dynamic rendering: the HTML is generated on each request hits the server
it is great when the data is changing often (e.g. user profile, dashboard, cart, etc.)
also good choice when rendering depends on request data (e.g. search params, cookies, etc.)

the default behavior in next.js is static rendering even if the page fetches data
because the static pages are faster and can be cached by CDN

but for some conditions, next.js will automatically switch to dynamic rendering
- the route has a dynamic segment (e.g. [id].js)
- the route uses request data (e.g. search params, cookies, etc.)
- an uncached data request is made


what is a CDN? Content Delivery Network
- a network of servers that are distributed across the globe
- they cache static assets (e.g. HTML, CSS, JS, images, etc.) 
and serve them to users from the nearest server


cabinId.js
we can convert a dynamic route to static by using the generateStaticParams function
it generates all the possible values for the dynamic segment at build time (like ids for cabinId)
so next.js can pre-render all the pages and serve them as static pages

like page.js in cabinId, we return an array of objects with all the possible cabinId values


*/


/*
if all the pages in the project are static, we can make static site generation (SSG)
by adding output: 'export' to the next.config.js file
then npm run build will generate a out folder with all the static pages
but if we have a dynamic route, this will throw an error

but also the images that were optimized using the Image component from next/image will not be generated
because vercel team use a dynamic API to optimize the images

so we either do not use the Image component 
or create our own loader (like cloudinary)



partial pre-rendering is a new rendering strategy
that combine static and dynamic rendering in the same page

first, the page is rendered as static page producing the static shell, 
then after dynamic parts are ready, they fill the gaps in the static page

This feature is currently experimental in next.js


*/


/*
how next.js caches data?


caching is the process of storing data in a temporary storage area (cache)
so that it can be quickly accessed later without having to fetch it again from the original source

caching in next.js is very aggressive, any thing can be cached, will be cached
also next.js provide APIs for cache revalidation and re-fetching

there are 4 main mechanisms for caching in next.js
- request memoization (server)
- data cache (server)
- full route cache (server)
- router cache (client)

- request memoization: 
Data fetched with identical GET requests (url + params + headers) during a single render.
Next.js caches the first result and reuses it for subsequent calls.
Only works in Server/Client Components, not in Route Handlers or Server Actions.
Cache lifetime = request lifecycle only.

- data cache: 
Persistent cache for fetch across requests.
Works across users and requests (server-wide).
Good for API/database responses.
Controlled by fetch options:
cache: 'no-store' → never cached.
next: { revalidate: n } → cache & revalidate every n seconds.
or we can export const revalidate = n; at the top of the file to set a default revalidation time


- full route cache:
Caches the entire rendered output (HTML + RSC payload).
Used for static rendering or ISR.


- router cache:
Client-side cache in the browser (per user session).
Stores RSC payloads of previously visited routes.
Makes back/forward navigation instant (SPA-like).
but the data may be stale if it was updated on the server


*/