// 17_SSR&Next.js 2 — React Server Components (RSC), Server vs Client Components, the "use client" boundary, Server Functions
// Docs: https://react.dev/reference/rsc/server-components | https://react.dev/reference/rsc/use-client | https://react.dev/reference/rsc/server-functions
// (concepts — the code below needs a framework like Next.js, it doesn't run in the Vite playground)

/* ============================================================
   THE IDEA

   Before RSC, every component's code was sent to the browser, even if it
   only displayed data. React Server Components split components into two kinds:

   SERVER COMPONENTS (the default in Next.js App Router)
   - run ONLY on the server (at build time or per request)
   - can be async and read data directly: database, files, secrets, APIs
   - their code is NEVER sent to the browser -> zero JS for them
     (a markdown library used in a Server Component costs the client nothing)
   - CANNOT use state, effects, event handlers, browser APIs, or context
     consumers (no useState, useEffect, onClick, window)
   - output: a serialized tree (the "RSC payload") that React merges into the page

   CLIENT COMPONENTS ("use client")
   - the React we've used in every previous folder: state, effects, events
   - still pre-rendered to HTML on the server (SSR), then hydrated in the browser
   - their code IS shipped to the browser

   Mental model: Server Components = the data/layout skeleton;
   Client Components = the interactive leaves (buttons, forms, filters, maps).
   ============================================================ */


/* ============================================================
   A SERVER COMPONENT

       // app/products/page.jsx   (Server Component by default)
       import { db } from "@/lib/db";
       import AddToCart from "./AddToCart";

       export default async function ProductsPage() {
         const products = await db.product.findMany();   // direct DB access, no API route needed
         return (
           <ul>
             {products.map((p) => (
               <li key={p.id}>
                 {p.name} — {p.price} EGP
                 <AddToCart productId={p.id} />   {/* a Client Component inside a Server one *\/}
               </li>
             ))}
           </ul>
         );
       }

   No useEffect, no loading state, no fetch from the browser: the data is
   in the HTML. Loading UI: wrap slow parts in <Suspense> (or loading.jsx).
   ============================================================ */


/* ============================================================
   "use client" — THE BOUNDARY

       // app/products/AddToCart.jsx
       "use client";                          // first line of the file
       import { useState } from "react";
       export default function AddToCart({ productId }) {
         const [added, setAdded] = useState(false);
         return <button onClick={() => setAdded(true)}>{added ? "✓" : "Add"}</button>;
       }

   - "use client" marks a file as an ENTRY POINT into client code: that file
     AND everything it imports become client code.
   - you don't put it on every interactive file — only on the boundary.
   - push the boundary DOWN: make the small interactive leaf a client
     component, keep pages/layouts as server components.

   RULES ACROSS THE BOUNDARY
   1. Server -> Client props must be SERIALIZABLE: strings, numbers, plain
      objects/arrays, Dates, Promises, JSX... NOT functions or class
      instances (except Server Functions, below).
   2. A Client Component can't IMPORT a Server Component (importing makes it
      client code). But it can RECEIVE one as children/props:
          <ClientModal>        {/* client *\/}
            <ServerCart />     {/* rendered on the server, passed in *\/}
          </ClientModal>
   3. Context providers are client components: wrap {children} in a client
      Providers component in the root layout.
   4. Keep secrets on the server: import "server-only" in modules that must
      never end up in client code (build fails if they do).
   ============================================================ */


/* ============================================================
   SERVER FUNCTIONS ("use server") — CALLING THE SERVER FROM THE CLIENT

   An async function marked "use server" runs on the server, but can be
   passed to / imported by client code. React sends a request under the
   hood (no API route to write). Used for MUTATIONS (a.k.a. Server Actions
   when used with forms):

       // app/products/actions.js
       "use server";
       import { z } from "zod";
       import { updateTag } from "next/cache";

       const schema = z.object({ name: z.string().min(2), price: z.coerce.number().positive() });

       export async function createProduct(prevState, formData) {
         const session = await auth();                         // ALWAYS check auth: it's a public endpoint
         if (!session) return { error: "Not authorized" };
         const parsed = schema.safeParse(Object.fromEntries(formData));
         if (!parsed.success) return { error: parsed.error.issues[0].message };
         await db.product.create({ data: parsed.data });
         updateTag("products");                                // refresh cached product data (3_three.jsx)
         return { success: true };
       }

       // a client form using it (12_Forms/1 — useActionState)
       "use client";
       const [state, formAction, isPending] = useActionState(createProduct, {});
       <form action={formAction}> ... </form>

   - works even before JS loads (progressive enhancement) with <form action>
   - validate input and check permissions INSIDE the function: anyone can
     call it with any data.
   ============================================================ */


/* ============================================================
   WHERE DOES REACT QUERY FIT NOW?
   - reading data for the first render: Server Components (fetch on the server)
   - client-side interactivity with server data (infinite scroll, polling,
     optimistic UI, data that changes while you look at it): React Query in
     client components, optionally seeded from the server
     (prefetch on the server + HydrationBoundary)
   - mutations: Server Functions, or React Query mutations calling an API
   A Vite SPA (no server components) keeps using React Query for everything.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - useState/onClick in a file without "use client" -> build error in Next.js.
   - "use client" at the top of the root layout -> the WHOLE app becomes
     client code; you lose the benefits.
   - Passing a function from a Server to a Client Component -> error (not
     serializable), unless it's a Server Function.
   - Server Functions are public HTTP endpoints: no auth check = security hole.
   - Server Components are not "SSR": SSR is a rendering step; RSC is a
     component type. Client Components are ALSO server-rendered to HTML.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What are React Server Components?
   A: Components that run only on the server, can be async and access data
      directly, and send no JavaScript to the browser. Interactive parts are
      Client Components marked with "use client".

   Q: Server vs Client Components — what can each do?
   A: Server: async data access, secrets, heavy libraries, zero client JS; no
      state, effects or events. Client: state, effects, events, browser APIs;
      code shipped to the browser.

   Q: What does "use client" actually do?
   A: Marks a module as the boundary where client code starts; it and its
      imports are bundled for the browser.

   Q: Can a Client Component render a Server Component?
   A: Not by importing it, but it can receive one as children/props from a
      Server Component parent.

   Q: What is a Server Function / Server Action?
   A: An async function marked "use server" that runs on the server but can be
      called from the client (e.g. as a form action). It must validate input
      and check authorization because it's a public endpoint.

   Q: Is RSC the same as SSR?
   A: No. SSR renders components to HTML for the first load; RSC is a kind of
      component that only runs on the server. Both are used together.
   ============================================================ */

export {};
