/*Hooks

hooks are functions that let you use state and other React features in functional components 
without writing a class

hooks always start with use
some conditions for using hooks:
    1.only called at the top level 
    (not inside a loop, condition, nested function, or an early return)
    2.only called in React functions (not in regular functions)

*/

/*useState

if we store data in localStorage 
and need to initialize a state with it when the component first mounts,
we can use the useState hook by:

const [watched, setWatched] = useState(() => {
    
    let storedMovies = localStorage.getItem("watched");
    return storedMovies ? JSON.parse(storedMovies) : [];
    
})

here we used a callback function to initialize the state 
and this will be invoked only on the initial render of the component, 
this is called lazy evaluation

*/



/*useRef

React is all about being declarative, so directly selecting a DOM element is not a good practice

declarative means that we describe what we want to see on the screen, not how to achieve it
not say: const div = document.createElement("div"); document.body.appendChild(div);
but say: <div></div>
and react will take care of creating the div and appending it to the body 
(handles the "how" internally)


the useRef hook allows us to create a mutable variable that persists across renders

it has 2 big use cases:
    - creating a variable that stays the same between renders
    - creating a reference to a DOM element

Refs are for the data that is not part of the UI, usually appear in effects or event handlers
not in JSX(otherwise use state)

ref.current: The property that holds the value

updating refs (unlike state) will not cause a re-render
*/


/*custom hooks

custom hooks are functions that let you reuse stateful logic across components
start with use keyword and has one or more hooks in it

can receive and return any relevant data (unlike components)

useMovies.js is a custom hook


*/