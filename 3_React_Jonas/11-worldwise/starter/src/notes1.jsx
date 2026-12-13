/*install eslint manually and make eslintrc.json and update vite.config.js*/

/*Routing

routing is the process of mapping urls to components
routing in React is handled by react-router-dom library (third party)


we can use links to navigate to other pages
we can use navLink same as links but with active class added to the active link


in css modules we use the class names not the elements itself
because for example if we select the ul in css module 
this will select all the ul in the UI not just in the page we want

but for class names, the css module add a random id at the end of it 
so if we create another class name in some other modules it won't match
*/

/*nested routes

nested routes are made by nesting routes inside other routes 
and use <Outlet /> to render the nested route

we can use index keyword in any of the nested routes 
to make it the default route with the parent route if the path matches exactly the parent path
<Route path="dashboard" element={<Dashboard />}>
  <Route index element={<Overview />} />   
  <Route path="settings" element={<Settings />} />
</Route>
when the path is /dashboard it will render the dashboard component and the Overview component

*/

/*params vs query

Params: part of the URL path → /users/:id
Query (search params): part of URL after ? → /search?lat=30&lng=50


params are used to pass data to the next page
query is used to store some global state that can be shared between pages


get the params using useParams() which retruns an object
get the query using useSearchParams() which returns an array 
[searchParams, setSearchParams] = useSearchParams()
const lat = searchParams.get('lat') // the name lat must be the same as the key in the url

setSearchParams is used to update the query
it will not reload the page, but it will re-render the component (can be used in pagination)
setSearchParams(prev => {
  prev.set('page', page + 1)
  prev.delete('lat')
  return prev  
})
setSearchParams({page: page + 1}) this will override the whole query
*/

/*auto navigation

we can use useNavigate() to navigate to another page

to go back using this hook we use negative numbers as how many steps to go back 
useNavigate(-1)
*/

/*navigate element

we can use navigate element to navigate to another page directly like what in app and cities
we want the app to render cities directly so navigate element is used

but we use replace keyword with it to make the page cannot go back


we can use this technique to make a home page and a dashboard,
each of them will have the same path, so for not duplicating the path we use navigate element
<Route index element={<Navigate to="/dashboard" replace />} />
<Route path="/dashboard" element={<Dashboard />} />
*/