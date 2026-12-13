/*Authentication

we can use any type of providers to authenticate the user
like google, facebook, github, etc. using the providers in the auth section in the supabase dashboard


we can implement any function of the authentication using the user management in the API docs

protectedRoute.jsx App.jsx
after the login(authentication), we should implement the authorization step
by checking the role of the user, and allowing the user to access the dashboard or not

useLogin.js
after login, we don't want to load the data again
so we can store the user in the cache by using setQueryData from the queryClient



we should change the RLS policies in the supabase dashboard 
to allow only authenticated users to access the data
authentication -> policies page
*/


/* DarkModeContext.jsx

we will implement the dark mode using a context to manage the state
and add some classes to the html elements to change the colors
and document.documentElement.classList.add("dark"); to add the class to the root element

we can use this line: window.matchMedia("(prefers-color-scheme: dark)").matches
to check if the user has dark mode enabled in his operating system
*/


/* Error Boundary

we can use the ErrorBoundary component to catch the rendering errors and display the error message

we use react-error-boundary library to make it easier
we wrap the <App> in the main.jsx file with <ErrorBoundary> component
which takes a fallback prop to display the error message

this is for the rendering errors, 
but for event handlers, effects, some async codes, etc, we can not use the error boundary

*/


/* for uploading the project to netlify

1. npm run build
2. make a netlify.toml file: 
netlify.toml:
    [[redirects]]
    from = "/*"
    to = "/index.html"
    status = 200
3. upload the dist folder to netlify



*/