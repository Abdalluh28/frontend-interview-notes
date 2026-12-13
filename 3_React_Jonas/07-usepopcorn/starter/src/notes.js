/*Component categories:

1. stateless/Presentational components
2. stateful/Container components
3. structural components

*/

/*

Prop drilling: Passing props from parent to child to grandchild and so on.
This is a common pattern in React, 
but it can be cumbersome to pass props through many levels of components.

to avoid prop drilling, we can use component composition, context API, or Redux.

Component composition: Breaking down a complex component into smaller components.

function Modal({ children }) {
    return (
        <div>
            {children}
        </div>
    )
}
function Success() {
    return (
        <p>Success</p>
    )
}
function Error() {
    return (
        <p>Error</p>
    )
}

function App() {
    return (
        <Modal>
            <Success />
        </Modal>
        <Modal>
            <Error />
        </Modal>
    )
}


*/



/*Prop types:

PropTypes is a library that helps you type-check the props passed to your components.



*/