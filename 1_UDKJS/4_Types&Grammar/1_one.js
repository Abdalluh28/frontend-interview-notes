// Run with: node 1_one.js
// Chapter 1 — Types + Chapter 2 — Values (part 1: arrays, strings, numbers)

/* ============================================================
   THE BUILT-IN TYPES

   JS has 8 types today:
   null, undefined, boolean, number, string, symbol, bigint, object

   All of them are PRIMITIVES except object.
   (The book lists 7: bigint was added in ES2020.)

   IMPORTANT: variables don't have types, VALUES have types.
   The same variable can hold a number now and a string later.
   ============================================================ */

console.log("--- typeof ---");
console.log(typeof undefined);    // undefined
console.log(typeof true);         // boolean
console.log(typeof 42);           // number
console.log(typeof "42");         // string
console.log(typeof Symbol());     // symbol
console.log(typeof 42n);          // bigint
console.log(typeof { a: 1 });     // object

console.log("--- typeof special cases ---");
console.log(typeof null);           // object   <- historical bug, null is NOT an object
console.log(typeof function () {}); // function <- functions are callable objects
console.log(typeof []);             // object   <- arrays are objects too
console.log(typeof NaN);            // number   <- "not a number" is a number

/*
   How to check the special cases correctly:
   - null    -> value === null
   - array   -> Array.isArray(value)
   - NaN     -> Number.isNaN(value)   (see 2_two.js)
*/
const maybeNull = null;
console.log(maybeNull === null, Array.isArray([])); // true true



/* ============================================================
   UNDEFINED vs UNDECLARED

   - undefined  : the variable EXISTS in scope, but has no value yet
   - undeclared : the variable was never declared in any reachable scope
                  -> reading it throws ReferenceError

   typeof has a special safety rule: typeof on an UNDECLARED variable
   returns "undefined" instead of throwing.
   ============================================================ */

console.log("--- undefined vs undeclared ---");
let declaredButEmpty;
console.log(declaredButEmpty);             // undefined
try {
    console.log(neverDeclared);            // undeclared
} catch (err) {
    console.log(err.name + ": " + err.message); // ReferenceError: neverDeclared is not defined
}
console.log(typeof neverDeclared);         // undefined -> no error!

/*
   Why this is useful: checking if a global feature exists.

   if (DEBUG) { ... }                    // ReferenceError if DEBUG is undeclared
   if (typeof DEBUG !== "undefined") {}  // safe

   Another way: check it as a property of the global object.
   if (window.DEBUG) {}       // browser
   if (globalThis.DEBUG) {}   // anywhere
   Missing properties give undefined, not ReferenceError.

   WATCH OUT: the typeof safety rule does NOT work in the TDZ
   (a let/const variable before its declaration line). See 7_seven.js.
*/
console.log(globalThis.DEBUG); // undefined


/* ============================================================
   ARRAYS

   Arrays are objects, so they can also have string keys.
   String keys are NOT counted in length.
   But a string that looks like a valid index becomes a real index.
   ============================================================ */

console.log("--- Arrays with string keys ---");
const arr = [];
arr[0] = 0;
arr["key"] = "value";
console.log(arr.length, arr["key"]); // 1 value

arr["1"] = "one";                    // "1" looks like an index
console.log(arr.length, arr[1]);     // 2 one

/*
   This is not recommended, use an object (or Map) for named keys,
   and arrays only for numeric indexes.
*/



/* ============================================================
   STRINGS

   Strings are IMMUTABLE: no method changes the original string.
   Every string method returns a NEW string.
   Arrays are mutable: many methods change the array in place.
   ============================================================ */

console.log("--- Strings are immutable ---");
let str = "hello";
str[0] = "a";               // silently ignored (TypeError in strict mode)
console.log(str);           // hello
console.log(str.toUpperCase(), str); // HELLO hello -> original unchanged

console.log("--- split / join ---");
const letters = "a-b-c".split("-");
console.log(letters);                // [ 'a', 'b', 'c' ]
console.log(letters.join());         // a,b,c  (default separator is a comma)
console.log(letters.join(", "));     // a, b, c

/*
   Borrowing array methods for strings: convert, change, convert back.
*/
console.log("hello".split("").reverse().join("")); // olleh


/* ============================================================
   NUMBERS

   All numbers are 64-bit floating point (IEEE 754 double).
   There is no separate integer type (except bigint, 9_nine.js).
   ============================================================ */

console.log("--- Formatting (all return STRINGS) ---");
const num = 3.14159;
console.log(num.toFixed(2));          // 3.14
console.log(typeof num.toFixed(2));   // string

console.log("--- Calling a method on a number literal ---");
/*
   42.toFixed(2) is a SyntaxError: the first dot is read as part of
   the number (the decimal point). It has nothing to do with boxing.
*/
try {
    eval("42.toFixed(2)");
} catch (err) {
    console.log(err.name);    // SyntaxError
}
console.log(42..toFixed(2));  // 42.00  (first dot = decimal, second = property)
console.log((42).toFixed(2)); // 42.00  (clearer)

console.log("--- Integers ---");
console.log(Number.isInteger(42), Number.isInteger(42.0), Number.isInteger(42.5)); // true true false
