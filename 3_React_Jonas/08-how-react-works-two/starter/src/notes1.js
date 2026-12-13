/*component lifecycle

component lifecycle has 3 phases: mounting, updating, unmounting

1. mounting: when component is added to the DOM
2. updating: when component is re-rendered because of state change or props change or etc
3. unmounting: when component is removed from the DOM


updating the state directly in a component is a side effect 
which causes the component to re-render in infinite loop

*/

/*useEffect hook

useEffect is a side effect hook that allows us to perform side effects in a component

we can handle side effects in event handlers triggered by events or using effects (useEffect)
effects are triggered when a component mounts, re-renders, or unmounts

so, we use effects to keep a component in sync with the outside world
while using events to react to a certian event in the UI

preferred way to handle side effects is the event handler


note: why when console something it appears twice?
because of strict mode, effects are run twice (but only in development mode)
*/


/*Dependency Array in useEffect

without the dependency array, React does not know when to re-run the effect
by using the dependency array the effect will re-run when any of the values in the array change


every state variable and prop used in the effect MUST be included in the dependency array

writing an empty dependency array will cause the effect to run once when the component mounts
does not write an dependency array at all will
make the effect run every time the component re-renders (very expensive)


from previous section, we know the 3 phases triggering a component: 
render (mount), commit, and browser paint
the effects are triggered after the browser paint because of 2 reasons:
    - they take more time to execute
    - if an effect set a state, a second render will be required 


useEffect(() => {
    console.log('A')
},[])
console.log('B')
this will console B, then A because the effect is triggered after the browser paint
*/

/* cleanup function

cleanup function in useEffect is called when the component is unmounted (optional function)
cleanup function also runs before the effect is executed again

when we need the cleanup function? 
whenever the side effect keeps happening after the component is unmounted

like when firing an API request, 
we need to clean up the previous request (race condition problem)
like also: API subscription, start timer, and add event listener


each effect just do ONE thing 

*/


/*
useEffect(() => {
    
    document.title = `${title}`

    return () => {
        document.title = 'useEffect Demo'
        console.log(`cleanup ${title}`)
    }
    
},[title])

in this example the cleanup function is called when the component is unmounted
so how it remembers the title when the component is unmounted?
    
    - this is simply because of the closure
    - closure occurs when an inner function remembers variables from its outer scope
    - here when the effect runs, it captures the title variable from component state
    - the cleanup function is created at that moment and remembers the title variable
    - even after the component is unmounted, 
      the cleanup function still has access to the title variable

*/


/*

another way for solving the race condition problem is to use AbortController 

useEffect(() => {
    const controller = new AbortController();

    fetch(`http://www.omdbapi.com/?apikey=${KEY}&s=${title}`, {signal: controller.signal})
    // rest of code


    return () => {
        controller.abort();
    }

},[title])

here the abort controller is used to cancel previous fetch requests before making a new one

*/


/* useEffect vs useLayoutEffect

useEffect is called after the render phase (after the browser paints the screen)
useLayoutEffect is called during the render phase (before the browser paints the screen)

useEffect: side effects not related to layout/paint (fetching, timers, logging, async work).

some use cases for useLayoutEffect is to measure DOM nodes, get the size of a component, etc.
before the browser paints the screen.

const ref = useRef(null);
const [tooltipHeight, setTooltipHeight] = useState(0);

useLayoutEffect(() => {
    const { height } = ref.current.getBoundingClientRect();
    setTooltipHeight(height);
}, []);

Pitfall: useLayoutEffect can hurt performance. Prefer useEffect when possible.

*/
