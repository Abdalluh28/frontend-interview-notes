/*context API

context API is used to share data between components without having to pass props 
to solve the problem of prop drilling

we have: 
    1. Provider: gives all components access to the "value"
    2. value: the value that is shared
    3. Consumer: all the components that need access to the value

when the value changes, all the components that access the value will re-render


we can create a context using createContext function
if we pass any value to it, 
this value cannot be changed over time so usually we pass null or leave it empty 

wrap the app in the context.provider and pass the value as props
the value will be accessible to all the components in the tree
we get the value using the useContext hook which returns an object with the value

we can make the context in a separate file and export it (PostContext.js)


*/

/*state management

types of state:
    - based on accessibility: local and global
    - based on domain: remote and UI state

for state accessibility,
if the component was rendered twice, should state update in one of them reflect in the other?
if no this is means to use local state

Local state → belongs to one component.
Global state → shared across multiple parts of the app.


for state domain, 
remote state is all application data loaded from a remote server (API)
UI state is everything else
UI state → e.g., dropdown open/closed, modal visibility, theme

remote state usually asynchronous and needs to re-fetching and updating

*/

/*where to place state?

1. local component using useState, useReducer, and useRef
2. parent component (lifting state up)

3. context using context API and useState (global state)
4. 3rd-party library such as Redux

5. URL using React Router
6. broswer using local storage or session storage



*/


/*

when dealing with asyncronous data, 
it is better to use dispatch function in the event handler functions

but for syncronous data, it is better to pass the dispatch function in the context
then create the actions in the components


*/


/*

when dealing with useNavigate hook we can define replace: true 
to make the back button cannot go back to the previous page

navigate("/app")
login -> cities -> (when back again to login, it returns to login not app)

navigate("/app", {replace: true})
login -> cities -> (when back again to login, it returns to app not login 
(the user cannot go back to login))

*/