/*Components, Instances, and Elements

Component is description of the UI and it is a function that returns a React element.
we can think of a component as a blueprint or a template for creating elements.

React then create one or more instances of that element each time we render it.
when we say Page made up of components, we mean that the page is made up of component instances.


JSX is converted to React.createElement() calls by Babel.
React elements are the result of these function calls
React elements contain the information necessary to create the actual DOM elements.

React elements just live inside the React application and are not part of the actual DOM.
but converted to the actual DOM elements by React.

*/

/*

calling a component function like this 
App() 
not <App />
will work but it will not have its own state and lifecycle methods, will be in its parent.

*/


/* phases for rendering a component

1. Render is triggered by a state change or a prop change or etc.
2. Render phase (Render is not updating the DOM or displaying elements on the screen,
Rendering only happens internally in React)

3. Commit phase (React updates the DOM and displays the elements on the screen)
what we traditionally think of as rendering is actually the commit phase in React.

4. Browser paints the screen (not related to React)

*/

/*phases one-by-one

1. Render phase: 
    There are 2 situations that trigger the render phase:
        - Initial render
        - State change or prop change
    
    NOTE: A render is triggered for the component whose state/props/context changed, 
    and React will also re-render its child components. 
    This does not mean that the entire app re-renders, 
    and React only updates the parts of the DOM that actually need changes after reconciliation.


    Render is not triggered immediately after a state change,
    instead, it is scheduled for when JS engine has some 'free time'


based on the render phase, 
React creates a new tree of React elements which creates a virtual DOM tree.
Virtual DOM is a tree of all React elements created from all instances in the component tree.

when updating a component, 
React creates a new virtual DOM tree with updating that component and its children.

this new virtual DOM tree is get reconciled with the fiber tree 
to figure out what needs to be updated in the actual DOM.

This reconciliation process is done by the React Reconciler which is called Fiber.

Then the result of the reconciliation process is a new fiber tree 
and a list of DOM operations that need to be used to write to the actual DOM.

Note that writing to the virtual DOM is very fast and easy compared to writing to the actual DOM.
so React does not update the entire actual DOM tree, only the parts that need to be updated.
and this is what Reconciliation all about

Reconciliation: deciding which DOM elements need to be updated
so the result from this process is a list of DOM operations 
that are necessary to update the actual DOM.

the Reconciler is the heart of React which now called Fiber

In the first render, React creates the initial fiber tree and the initial actual DOM tree.
Fiber tree is never destroyed, it is only updated and reused.

all of this can be done asynchronously.


Diffing operation is the process of comparing two virtual DOM trees 
and figuring out what has changed.


so the FINAL RESULT of the render phase is a new fiber tree and a list of DOM operations 
that need to be performed.



*/


/*

2. Commit phase:

    At this point, React has created the new fiber tree and the list of DOM operations.
    The DOM operations are then executed in the commit phase.
    This process is synchronous unlike the render phase.


React itself does not touch the DOM, it only renders, 
and does not know where the render result will go
so the Commit phase is done by ReactDOM which is a package that is part of React.

*/


/*Summary

when a trigger happens either the first render or a state change,
React will make a new virtual DOM tree and compare it with the current Fiber tree
by the reconciliation process and diffing algorithm 
to figure out what needs to be updated in the actual DOM.
this results of an updated Fiber tree and a list of DOM operations that need to be performed.

This render phase is asynchronous

Then in the commit phase, ReactDOM will perform the DOM operations in the list.
This commit phase is synchronous to ensure a consistent UI.

Then the browser paints the screen based on the updated DOM.

*/