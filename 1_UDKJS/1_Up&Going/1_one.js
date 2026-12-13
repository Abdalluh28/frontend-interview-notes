/* You Don't Know JS 
    up & going: 59
    Scope & Closures: 70
    this & Object Prototypes: 142
    Types & Grammar: 160
    Async & Performance: 258
    ES6 & Beyond: 239
*/


// Expressions

let b = 5;
let a = b * 2;
/* this statement has 4 expressions:
2 -> literal expression
b -> variable expression
b * 2 -> arithmetic expression
a = b * 2 -> assignment expression
*/

alert(a); // call expression 

/* JavaScript is interpreted but:
    when you run JavaScript, the engine first compiles the code into machine code and then executes it, 
    rather than interpreting it line by line. 
    This improves the speed and performance of JavaScript execution.
*/


/* console.log:
  console -> object reference
  log -> method
*/

/**
 to take input from user: 
 let name = prompt( "Please tell me your name:" );
 */


 // += -= *= /= are called compound assignment operators
 // == loose equality operator, === strict equality operator


/* 
    the convirsion from one type to another is called type coercion
    loosly equality: == make the implicit corersion itself  
    ( '99' == 99 ) -> the left-hand side is implicitly converted to number and return true

*/


/*
    constant in javascript: usually capitalized, with underscores _ between multiple words.
    const TAX_RATE = 50;
*/


// typeof('abc') -> "string" not string
/*
    let a = 'abc';
    typeof(a) -> not getting typeof a but getting typeof the value of a -> 'abc'
    means that Only values have types in JavaScript; variables are just simple containers for those value.
*/

// typeof(null) -> will return object not null


/*
    let obj = { a: 1, b: 2 };
    obj.a or obj['a'] -> 1
*/