/* React Patterns section

we will use the following React patterns:
1. render props
2. higher order components
3. compound components


render props example: 
https://codesandbox.io/p/sandbox/react-render-props-final-elme76?file=%2Fsrc%2FApp.js

render props is a pattern where we pass a function called render as a prop to a component
to enable the component to know what to render and how to render it.

the render props pattern was the main way for sharing stateful logic between components
before react introduced hooks. (still used but less common)



2. higher order components:

a higher order component is a function that takes a component as an argument
and returns a new component that wraps the original component.

the convention is to name the higher order component with the word "with"
it is almost not used anymore, but it is still used in some projects.

it is useful when we want to add some extra functionality to a component
without modifying the original component. 
(or we can't modify the original component like a 3rd party library)

*/

/*

3. compound components:

example: https://codesandbox.io/p/sandbox/react-compound-components-final-igzh7c

a compound component is a component that is made up of multiple smaller components
and is used to group related functionality together.


we usually use the contextApi to create compound components

1. create a context
2. create the parent component
3. create the child components to help implementing the parent component
4. add the child components as proeprties to the parent component

Modal.jsx is an example of a compound component
before making it a compound component, it was a regular component
we will use something called React portals

React protal is a feature that allows us to render a child component outside of the its parent DOM
like modal, tooltip, menu, etc.
why using it instead of just css? to ensure non conflict with the overflow hidden property


if we want to implement the click outside the modal to close it,
we can use ref.current.contains(event.target) to check if the modal contains the clicked element

but we use document.addEventListener('click', handleClick, true)
why true? We pass true as the third argument 
so the event listener runs in the capture phase instead of the default bubble phase. 
Without this, when we click to open the modal, the opening action runs first, 
and then the click event bubbles up to this listener, 
which detects it as an “outside click” and immediately closes the modal again. 
Using the capture phase lets this listener run before the bubbling handlers, 
preventing that flicker effect.



we will use the compound components pattern to make the table also (CabinTable-v1.jsx)
and there is an example for render props pattern, 
instead of passing the cildren to Table.Body, 
we will pass the data and the render function (how the data should be rendered)

*/

/* filter and sort
Filter.jsx
we will use the url to store the data needed to apply the filter to make this reusable.
if we used state in the table itself, then this filter component will be related to that table only

we will use useSearchParams hook to set and get the url search params

if we want to pass some props without destructuring them,
we can use the ...props syntax to pass them as an object
component({ name, ...props })
<NewComponent {...props} />
this will pass an object with all non destructured props to the new component


*/
