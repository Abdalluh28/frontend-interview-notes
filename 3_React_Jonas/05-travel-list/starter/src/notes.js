// controlled element is an element whose value and action are controlled by the state

/*State VS Props

State is internal data owned by the component, but props is external data owned by the parent component.

State is the component memory, but props is similar to function parameters.

State can be changed by the component, but props are read-only.

Updating state will cause the component to re-render, but not in updating the props 
(unless receiving new props).

State is used to make the component interactive, 
props are used by the parent to configure the child component.

*/
/*Thinking in React: 

1. Break the UI into a component hierarchy.
2. Build a static version in React.
3. Think about state: 
    - when to use state
    - types of state: local VS global
    - where to place each piece of state

4. Establish data flow:
    - one-way data flow
    - child-to-parent communication
    - accessing global state

State Management:
    - deciding when to create pieces of state
    - what types of state are necessary
    - where to place each piece of state
    - how data flows through the app 

Local State VS Global State:
    - local state is needed only by one or few components and only those components have access to it
    - global state is needed by many components and any component can access it


if we have state in a component we need to use it in another component (not the child), 
we can lift the state up to the parent component and pass it down as props to the child component
like (items and handleItems) in App.js 

*/

/*derived state

Derived state is a state that is calculated based on the other state or props of the component.

const [cart, setCart] = useState([]);
const [total, setTotal] = useState(0);
const [numItems, setNumItems] = useState(0);

this is a bad practice because we are duplicating the data, every time the cart changes:
    we need to re-calculate the total 
    we need to make the variables in sync
    the component will re-render 3 times (which is not efficient)
so here we can make the total and numItems as variables and calculate them based on the cart state

*/

/*
VSC we can use refactor to extract the function to a new component automatically
*/