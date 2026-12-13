/*Section 19*/

/*Performance Optimization

some tools to optimize performance in React applications:
1. prevent wasted renders
2. improve app speed and responsiveness
3. reduce bundle size

how to implement each one?
1. by using memo, useMemo, useCallback, and passing elements as children or regular props
2. by using useMemo, useCallback, and useTransition
3. by using code splitting, lazy loading, and fewer 3rd party packages

*/


/*component rendering

reasons for re-rendering a component:
1. state change
2. context change
3. parent component re-rendering


props change do not make a component re-render, only the parent component re-renders, 
which in turn re-renders the child component
so the main reason is parent component re-rendering not the props change


not all re-renders make DOM updates, just make a change in the virtual DOM and compare,
that what called wasted renders: a re-render that doesn't change the DOM

this is only a problem when the re-rendering happens too frequently, or the component is too slow



passing components as children will make them be already created before they passed to the parent,
so they will not be re-created again because they could not have been affected by any state change, 
unless they do actually consume the context itself. 
*/


/*Memoization

memoization is a optimization technique that executes a pure function once, 
and saves the result in memory
when executing the same function again with the same inputs, it returns the result from memory 
instead of re-executing the function


the regular behavior of React is to re-render the child component when the parent re-renders,

but if we use memo, it will not re-render the child component unless the props change
but memo is ONLY affects props, not the state or context

memo is useful when the component is heavy to re-render

example: Archive in app-memo.js atmoic-blog project
*/


/*memo problem

in JS, {} != {}, so if we pass an object as a prop to a memoized component,
it will always re-render because the object is not the same reference as the previous one


to fix this, we can use useMemo hook to memoize any value and useCallback to memoize any function
the same idea as memo, any value or function will be stored in memory 
and will not be re-created again unless the dependencies change 

there is a dependency array, so the value will be re-created only when the dependencies change
ex: const ArchiveObj = useMemo(() => {
    return {
      show: false,
      title: "Post archive",
    }
  }, []);

the same for useCallback hook, but this is for functions


the difference between them is that useMemo stores the result of the function (the value),
but useCallback stores the function itself



React think of the setter functions of useState hook always have a stable identity,
so they are not change on renders, which means they are automatically memoized 

const [show, setShow] = useState(false); // setShow is stable identity
So if you pass setCount as a prop to a child component, 
React won’t treat it as a new function on every render — it stays the same.

You don’t need to worry about unnecessary re-renders caused by setCount being a "new function".

*/

