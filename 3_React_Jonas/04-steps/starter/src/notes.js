/*

State is the memory of the component
State is mutable
Updating state will cause the component view to re-render
can persist local variables between renders

useState hook return an array with two elements:
1st element is the state
2nd element is a function to update the state

calling hooks is done only at the top level of the component
hooks can't be called inside loops, conditions, or nested functions


DO NOT Update State Directly:
when you update the state directly, React has no way of knowing that the state has changed
so it will re-render the component with the old state

Updating object or array state directly will work (not all the time) but it is very bad practice

Udating state should be done immutably (React all about immutability not direct mutability)

*/

/*

Updating State: 
    setStep(step + 1) // this will work but not recommended
    setStep((currStep) => currStep + 1) // this is recommended.     why?

    because the first one is synchronous 
    so multiple state updates in the same cycle might not immediately reflect in the state.

    the second one is asynchronous and will always reflect the latest state


each component has its own state
when rendering a component multiple times, each component will have its own state
updating any of them will not affect the other components

*/


/*children prop

children prop is a special prop that is passed to components 
that represent the content between the opening and closing tags of the component

so we can write any component with its clsoing tag like what in html and pass its content

<Button> 👈 Previous </Button>
<Button> Next 👉 </Button>

so the content between the opening and closing tags is the children prop

function Button ({ childern }) {
    <button> {childern} </button>
}

*/