/* styled components ---- all of this for App-v1.jsx

styled components is a library that allows you to write css in js using tagged template literals
the way it works is that we take a regular HTML element and 
using the styled function we create a new React component 

most prop of this is that it eleminate the problems of global CSS and classes names
because each styled component works only for that component written in it

use it like this: 
const H1 = styled.h1`
    color: red;
    font-size: 2rem;
    text-align: center;
`


for styling the App itself (which it inside a div), the convention is to call it StyledApp

*/

/* GlobalStyles

we can use createGlobalStyle to create a global style for the whole app
the way it works is that we create a new React component and use it in the App component
but does not accept any children and it is self closing tag

*/

/*
to use hover we can use &:hover like this:
&:hover {
    background-color: var(--color-brand-700);
}

we can pass props to any component and set its type using (as) keyword
and then use it like:
const Heading = styled.h1`
${(props) => props.as === 'h1' && css`
    font-size: 4.8rem;
    color: red;
`}
`
<Heading as="h1">Styled Components</Heading>

(as) keyword also allows us to change the tag of the component
<Heading as="h2">Styled Components</Heading>
so this will change the HTML tag to h2


we can use (type) keyword also and use props.type
but this does not change the tag
*/



/*
to use navLink from react-router-dom and style it, 
we can use styled() and pass the name of the component we want to style.
styled(navLink)`

`
like MainNav.jsx

*/