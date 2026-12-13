/*
to use eslint: 
npm i eslint vite-plugin-eslint eslint-config-react-app --save-dev
make a .eslintrc.json file with the following content:
{
    "extends": "react-app"
}

in vite.config.js, add the eslint plugin:
import eslint from 'vite-plugin-eslint'
plugins: [react(), eslint()],

we can skip eslint for any line by writing the comment // eslint-disable-next-line before the line

*/

/*Application Planning

1. gather the application requirements and features
2. divide the application into pages
    2.1 think about the overall and page-level UI
    2.2 break the desired UI into components
    2.3 design and build a static version (no state yet)

3. divide the application into feature categories
    3.1 think about the data flow and state management

4. decide which libraries to use (technology decisions)

*/

/*

we can divide folders into
- features: each feature has its own folder (e.g. auth, home, user, cart, etc.)
- ui: reusable components (e.g. Button, Input, Modal, etc.) with no side effects
- services: API calls, data fetching, etc.
- utils: utility functions, helpers, etc.
- hooks: custom hooks
- pages: the main application pages (or just put each page in its own folder in features)

*/

/*new way of routing in this project

we can implement routing using the new `createBrowserRouter` and `RouterProvider`
from `react-router-dom` v6.4+.
createBrowserRouter takes array of route objects, each with a path and an element.
and returns a router object that can be passed to RouterProvider.

note that: data fetching and loading can be done using this new routing system, 
not the old one (in worldwise project)
so this new way is powerful for data loaders, data actions, and data features.

we define the nested routes using the `children` property in the route object.
the `Outlet` component is used to render the child routes in the parent route.

the app layout which does not have a path is called the layout route,
and it is used to wrap the main content of the app.

*/

/*data fetching:

we can use the new `loader` function in the route object to fetch data for the route.

define the loader function in its related file, 
e.g. loader for menu in `src/features/menu/Menu.jsx`
then import it in the route object and pass it to the `loader` property.
then we can use the `useLoaderData` hook to access the data in the route.

props of this approach:
- the data is fetched before the component is rendered (no waterfalls in useEffect)

but in the old approach, the data is fetched after the component has rendered (create waterfalls).

we can know the loading status of the data by using the `useNavigation` hook
from `react-router-dom`, which returns the current navigation state (loading, idle, submitting).
like createOrder.jsx

the loader function also has access to the params 

we can implement the error handling using the `errorElement` property in the route object.
and also know the error state using the `useRouteError` hook.
*/

/*
loaders are used to read data, actions are used to write data or mutate data.
actions are functions that are called when a form is submitted or an action is triggered. 
with the request and params as a parameters
request to access the request object, params to access the route params like id

we can define the action function in the route object and use the `useActionData` hook

trik on forms: we can pass any data out of the form using a hidden input

we don't need to use the `useState` hook to manage the form state,
or handle the form submission manually,
actions do all the work for us.

we can handle the errors in the action function, by returning an object with the errors, 
and then we can display the errors in the form using the `useActionData` hook
*/