/*section 19, vid 251

bundle: a collection of js files that are compiled into a single file 
that contains all the code needed to run the app 

whenever the URL changes, the client renders a new component, 
but without loading any new files, because all JS code is already in the bundle

bundle size: the size of the JS file that contains all the code needed to run the app
must be downloaded by the browser before the app can run
so bigger bundle size means slower loading time, and slower app performance

how to optimize bundle size?
1. code splitting: split the bundle into smaller bundles, 
so only the code needed for the current page is loaded (lazy loading)

ex: App.jsx in worldwise project

we also need to display a loading spinner, and this will be done using the Suspense component in React
suspense is a component that allows some components to wait for something to happen
and shows a fallback UI while waiting

*/


/*DO and DONT

DO NOT optimize permaturely, only when you have a performance problem
do not wrap all components, values, and functions in memo, useMemo, or useCallback
do not optimize the context if it's not slow and does not have many consumers


DO: 
find performance problems in your app using the React DevTools Profiler or visual inspection(laggy UI)
then optimize these problems
memoize expensive re-renders and calculations
optimize the context if it has many consumers and changes frequently
implement the code splitting and lazy loading for SPA routes


*/


/*more of useEffect

we know every state variable or prop used inside the effect must be included in the dependancy array

also any context value and reactive values 

do not use objects or arrays as dependancy values, because they are created at every render
and React sees them different, as {} !== {} (reference comparison)



avoid using effects for these cases:

1. responding to events: use event listeners instead
2. fetching data on component mount: fine with small apps, 
but use libraries like react-query for bigger apps
3. synchronizing state changes with one another: try to use derived state and event handlers instead

*/

/*workout-timer project

all children components were rendered when the state of the parent component changed (timer function)
so to fix this, we need to memoize these components using memo();
and useMemo() with the props that changed like workouts in Calculator component


in Calculator component, when updating the duration using useEffect hook, 
it triggers the component to be re-rendered

as one of disadvantages of useEffect hook is that it run after the component is rendered, 
so it will cause the component to be re-rendered again

when a function is imported in the dependancy array, it must be memoized using useCallback()
to avoid re-creating the function at every render, and causing the component to be re-rendered again
like playSound function in Calculator component
it can not be placed outside the component as it has a reactive value (allowSound)
*/