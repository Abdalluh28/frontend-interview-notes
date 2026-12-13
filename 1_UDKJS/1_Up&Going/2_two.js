// array is an object but store the values in indices not key-vaule pairs
// so they can also have properties like length, push, pop, shift, unshift, etc
// array is used for numerically positioned values and objects are used for named properties

/**
    functions are a subtype of objects, typeof functions is 'function'
*/

/*
    built-in functions in javascript came from objects like String and Number which have methods and properties
    on their prototype like toUpperCase(), charAt(), toFixed(), etc
    let a = 'abc';
    let b = a.toUpperCase(); 
*/

/* true or false
    "" means false but [] and {} means true
*/

/* == and ===
    == is loose equality, checks for value equality with implicit coercion allowed 
    === is strict equality, checks for value and type equality (here implicit coercion is not allowed)


    if ('42' == 42) -> this will return true by making it -> if (42 == 42)
*/


/*
    == or === rules is applied if the values are primitive 
    in non primitive values like object, function, array, etc:
    these values are compared by reference so the equality is based on the reference only 
    not the values of the object

    let a = [1, 2, 3];   let b = [1, 2, 3];   let c = '1,2,3';

    a == c -> true      the array is coerced to string with (,) to become '1,2,3'
    b == c -> true
    a == b -> false
*/


/* Inequality
    let a = 42;    let b = '43';    let c = '44';
    a < b -> true
    b < c -> true

    let a = 42;    let b = 'foo';

    a < b -> false      here the b is coerced to NaN and the NaN in JS is neither greater-than nor less-than any other value
    a > b -> false
    a == b -> false

*/


/* variables
    variables names are case-sensitive and starts with a-z A-Z _ $

    reserved words cannot be used as variable names but can be used as property names like 'string', 'typeof', etc
*/


/* strict mode
    function foo() {
        "use strict";
        a = 42;    this will throw ReferenceError because a is not defined
    }
    foo(); 
*/