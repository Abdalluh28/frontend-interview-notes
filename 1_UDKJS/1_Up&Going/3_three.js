/* Functions 

in js, functions are just another type of value that can be assigned to variables or passed as arguments.

function foo() {}   this is doing 3 things: 

1. Defines a function with the name foo.
2. Creates a variable foo in the current scope
3. Assigns the function to this variable foo


although you declare foo as a function, 
JavaScript treats foo just like a variable that stores a value — in this case, a reference to the function.


let foo = function() {}   -> anonymous function because it has no name
let x = function bar() {} -> named function


(function foo(){})();   -> Immediately Invoked Function Expressions

(function printHello() {
    console.log('hello')
})(); 
this function will be called when the code is loaded

*/


/* Closure

function makeAdder(x) {
    function add(y) {
      return x + y;
    }
    return add;
}

let addFive = makeAdder(5); -> here addFive is a reference to the add function which remembers the value of x is 5
let addTen = makeAdder(10); -> here addTen is a reference to the add function which remembers the value of x is 10

addFive(2) -> 7
addTen(2) -> 12


*/


/* this identifier
in a function, this refers to an object, but which object it points to? depends on how the function was called.
so It's important to realize that (this) does not refer to the function itself

let bar = "bar";
function foo() {
    console.log(this.bar);
}
let obj = {
    bar: "abc",
    foo
}

foo();      -> "bar"
obj.foo();  -> "abc"
new foo();  -> undefined
*/



/* document
The document variable exists as a global variable when your code is running in a browser.
It's not provided by the JS engine, nor is it particularly controlled by the JavaScript specification.


It's a special object, often called a "host object"

document.getElemetnById() -> it's just a thinly exposed interface to a built-in method provided by the DOM API

the DOM and its behavior is implemented in something more like C/C++
*/

/* alert
alert is provided to your JS program by the browser, not by the JS engine itself.
*/