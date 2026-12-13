/*
next auth

first to setting up next auth, we need to store NEXTAUTH_URL and NEXTAUTH_SECRET in the .env.local file
NEXTAUTH_SECRET can be generated using (generate secret vercel) from google

for google provider, we need to create a project in google cloud platform (google developer console)
create project -> oauth consent screen (external) -> app name, etc -> 
create oauth client -> authorized JS and redirect URIs
JS url must be the same as NEXTAUTH_URL
redirect URL must be NEXTAUTH_URL/api/auth/callback/google
then we get the client ID and client secret and store them in the .env.local file
then install next auth (npm i next-auth@beta)

then in auth.js in _lib folder, we set up the next auth configuration
we can use the handlers functions in the api folder to handle the auth requests
auth/[...nextauth]/routes.js  
the [...nextauth] is a catch all segment that matches all routes that start with /api/auth
in this route file, we export the GET and POST handlers from the auth.js file
and the auth function to be used in the middleware and signIn and signOut functions

Navigation.js
after signin we can use the auth object from next auth to get the session which has user info
note that for images coming from google we should add referrerPolicy="no-referrer" 
to avoid cors issues

of course using the auth function will make the component dynamic as it use cookies
*/

/* authorization

middleware.js
middleware in next.js is a function that runs between the request and the response
it can be used to check if the user is authenticated before allowing access to protected routes

by default, middleware runs before every route in the project
it should have a matcher (config object) to specify which routes it should run on

middleware.js file is placed in the root of the project (not in the app folder)

most important usecase for it is that is can read and set the cookies and headers
it needs to produce a response by 2 ways:
 - redirecting to another route
 - send the response directly (less common)


we can apply the middleware using the auth function from next auth
and adding a callbacks in the auth config in auth.js file
the callbacks is an object that contains functions that are called at different points in the auth flow
like authorized() function that is called when the user trys to access a protected route
if it returns true, the user is allowed to access the route

the callbacks function has more functions like signIn, redirect, session, jwt

*/
/*
to add a custom login page, we can specify the pages object in the auth config in auth.js file
and use the signIn function from next auth in the custom login page
but we need to make the login in the server (means we cannot use onClick event in the button)
so we use the server actions which can add interactivity to the server components
the idea is to create a form that submits to the server action function

we make a actions.js file in the _lib folder
it must start with "use server" directive
then we export the functions we want to use in the server components
the server actions also can be called from client components and still work in the server


*/

/*
to connect the new user login with the database, 
we can use the signin callback in the auth config in auth.js file
this signin callback runs before the actual sign in process happens
like middleware for example
and it has access to the user object, account, profile, credentials
and it should return true or false to allow or deny the sign in process


we can use another callback function to add the userId to the session object
by using session callback in the auth config in auth.js file
this session callback runs after the sign in process
and it has access to the session object
which we can modify to add more properties to it like userId and return it
so whenever we access the session object, it will have the userId property

*/