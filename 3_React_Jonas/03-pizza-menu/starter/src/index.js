import React from "react";
import ReactDom from "react-dom/client";
import { pizzaData } from './data.js';
import './index.css';

function App() {

    // App must start with a capital letter
    // any function component must return a markup or null

    return (
        <div className="container">
            <h1 className="header">Hello World</h1>
            {/* <Pizza name="Pizza Spinaci" ingredients="Tomato, mozarella, spinach, and ricotta cheese" 
            photoName="pizzas/spinaci.jpg" price={12} />
            <Pizza name="Pizza Margherita" ingredients="Tomato, mozarella, and basil"
            photoName="pizzas/margherita.jpg" price='10' /> */}
            {pizzaData.length > 0 && (
                <ul className="pizzas">
                    {pizzaData.map((pizza, index) => {
                        return <Pizza key={index} pizzaObj={pizza} />
                    })}
                </ul>
            )}

            {/* if pizzas = [] and we checked on pizzas only it will give true and render empty ul
                but for length it will not render anything */}

            <Footer />
        </div>
    )
}

function Pizza(props) {
    const { photoName } = props.pizzaObj; // destructuring the props
    return (
        <li className="pizza">
            <h1 style={{ color: "red", fontSize: "48px", textTransform: "uppercase" }}>{props.pizzaObj.name}</h1>
            <p>{props.pizzaObj.ingredients}</p>
            <p>Price: {props.pizzaObj.price + 3} $</p> {/*note: price if passed as number must be in {} not "" */}
            <img src={photoName} alt="pizza" />
        </li>
    );
}


function Footer() {
    const hour = new Date().getHours();
    const openHour = 12;
    const closeHour = 22;
    const isOpen = hour >= openHour && hour < closeHour;
    return (
        <footer className="footer">
            <p>{isOpen ? "We are open" : "We are closed"}</p>
            <button className="btn">Order</button>
        </footer>
    );
}

// ReactDom.render(<App />, document.getElementById("root"));

const root = ReactDom.createRoot(document.getElementById("root"));
root.render(<React.StrictMode><App /></React.StrictMode>);

/* JSX:

    - JSX is a syntax extension for JavaScript
    - JSX allows us to write HTML inside JavaScript
    - JSX is converted into JavaScript at runtime using a transpiler like Babel


    imperative vs declarative programming:
    
    - Imperative programming: 
        - Manual DOM element selection and manipulation
        - step-by-step DOM mutation
        - how to do things
    
    - Declarative programming:
        - Describe the desired UI using JSX based on current state
        - React takes care of updating the DOM 
        - React is an abstraction over the DOM: We never touch the DOM directly
        - what we want to see on the screen
*/

/* style:

    - Inline styles:
        - style attribute accepts a JavaScript object
        - values are strings
    
    seperation of concerns in vanilla JS is about one file for HTML, one for CSS and one for JS
    so inline styles are not recommended
    but in React, separation of concerns is about components, so we can use inline styles 
*/

/* props

    - props are read-only, changed only by the parent component
    unlike state which is mutable by the component itself

    mutating props (changing object outside its component) is making side effects 
    which is make the function to be not pure

    react uses one-way data flow, so props are passed from parent to child only 
    
*/