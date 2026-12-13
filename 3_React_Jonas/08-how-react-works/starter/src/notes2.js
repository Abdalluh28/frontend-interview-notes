/* 
Diffing is the process of comparing two virtual DOM trees and figuring out what has changed.

Diffing is based on 2 assumptions:
    - Two elements of different types will produce different trees
    - Elements with stable key stay the same accross renders

we have 2 senarios:
    - same position, different element
    - same position, same element

for 1st senario, React will destroy the old element and its children and its state.
and create a new element and its children and its state.


for 2nd senario, React will keep the old element and its children and its state.

if the props changed for the same element, React will not reset the state 
unless the component has a unique key. (like Tap component in App.js)


*/


/*Key prop

Key prop is a special prop that used to tell the diffing algorithm that this element is unique.
so React can distinguish multiple instances of the same component.

Key prop is used in 2 big cases:
    - lists 
    - reset state


for using key in lists, 
<ul>
    <Question question={q1} />
    <Question question={q2} />
</ul>

when we update it to be:
<ul>
    <Question question={q0} />
    <Question question={q1} />
    <Question question={q2} />
</ul>
Without key, React falls back to index-based diffing, 
which works but is inefficient and can cause bugs if list order changes.

React tries to match without keys, but mismatches happen easily.
and may create a new components even for q1 and q2.
which is bad for performance, because components of q1 and q2 are the same, 
so React should keep them.

so Key prop is used to tell React that these components are unique and should be kept,
and only render the new component


for using key in reset state,
we can use key prop to reset the state after the props passed to the component changed.
without using key prop, React will keep the old state even if the props changed.
<UserProfile key={user.id} user={user} />
Without key prop, React will keep the old user even if the props changed until the next render.

*/


/*

Pure function:
    - always returns the same output for the same input
    - does not have side effects (does not change anything outside of the function)
    - does not modify the input


Render logic is what we write in the component functions to describe the UI.
Render logic in React components should be pure functions.

Render logic does not perform newtwork requests, timers, directly use the DOM API, and 
does not mutate the objects or variables outside of the function (so we cannot mutate props).
and never update state or refs inside the render logic (will create infinite loop).

all of these side effects should be done in the event handler functions

if we need to create a side effect as soon as the component function is first executed,
we can use the useEffect hook.

*/


/*state update batching

const reset = () => {
    setStateOne(0);
    console.log(stateOne)
    setStateTwo(0);
    setStateThree(0);    
}

React batches the state updates together and only updates the DOM once.
React doesn’t re-render until after the event handler finishes.
so the console.log will log the old state value (not 0) 
because the re-render is not happened yet.
the state updates are applied asynchronously.
this is also applied for a single state update.


what if we need to get the updated state value immediately after the state update?
we can use the useEffect hook.

or we can update the state using a callback function
setLikes( likes => likes+1)
setLikes( likes => likes+1)
setLikes( likes => likes+1)

after these 3 operations likes will increase by 3

if we write setLikes(likes + 1)
3 times it will make it just 1 at the end not 3


but for func () => {
    setLikes(likes + 1);
    setLikes(likes + 1);
    setLikes(likes + 1);
    console.log(likes); // it will log 0 not 3 although the state is updated to 3
}

*/