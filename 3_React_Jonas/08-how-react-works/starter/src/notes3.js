/*how events work in react

when an event happens, React creates an event object in the root document,
then moving down untill it reaches the target element during a phase called the capturing phase.
then moving up to the root element during a phase called the bubbling phase.

Note: during the capturing and bubbling phases, 
the event object passes through all the elements one by one
Note: event handlers listen to events during the target event and also the bubbling phase 

*/


/*React is a Library, not a Framework

a framework is a collection of libraries

a library is a collection of functions and components
to build large-scale application, 
we need to include many libraries like React Router, Redux, etc.


*/