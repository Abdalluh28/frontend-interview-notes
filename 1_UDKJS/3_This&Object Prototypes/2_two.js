// Run with: node 2_two.js
// Chapter 2 — this All Makes Sense Now! (part 1: default + implicit binding, call/apply/bind)

/* ============================================================
   THE CALL-SITE

   The call-site is the place in the code where the function is CALLED
   (not where it is declared). To find `this`, look at the call-site and
   check which of 4 rules applies:

   1. default binding   -> foo()
   2. implicit binding  -> obj.foo()
   3. explicit binding  -> foo.call(obj) / foo.apply(obj) / foo.bind(obj)
   4. new binding       -> new foo()

   This file: rules 1 and 2, plus an intro to call / apply / bind.
   3_three.js: rules 3 and 4.   4_four.js: which rule wins.

   NOTE: in Node, top-level `var` does NOT become a global property
   (see 1_one.js), so the demos use globalThis.a = ... explicitly.
   ============================================================ */


/* ============================================================
   RULE 1: DEFAULT BINDING

   A plain, standalone call: foo()
   Used when none of the other rules applies.

   - non-strict mode: `this` = the global object
   - strict mode    : `this` = undefined (the global object is NOT eligible)
   ============================================================ */

console.log("--- Default binding (non-strict) ---");
globalThis.a = 2;

function foo() {
    console.log(this.a);
}
foo(); // 2

console.log("--- Default binding (strict) ---");
function fooStrict() {
    "use strict";
    console.log(this.a); // this is undefined -> reading .a throws
}
try {
    fooStrict();
} catch (err) {
    console.log(err.name + ": " + err.message); // TypeError
}

/*
   What matters is whether the FUNCTION BODY is strict, not the call-site.
   A non-strict function called from strict code still gets the global object.
*/


/* ============================================================
   RULE 2: IMPLICIT BINDING

   When a function is called as a property of an object (obj.foo()),
   `this` is that object (the "context object").
   ============================================================ */

console.log("--- Implicit binding ---");
var obj = {
    a: 42,
    foo: foo,
};
obj.foo(); // 42 -> this === obj, so this.a is obj.a

/*
   Only the object DIRECTLY before the function at the call-site counts
   (the last object in the property chain).
*/

console.log("--- Only the last object in the chain matters ---");
var obj2 = {
    a: 42,
    foo: foo,
};
var obj1 = {
    a: 2,
    obj2: obj2,
};
obj1.obj2.foo(); // 42 -> this === obj2, not obj1


/* ============================================================
   IMPLICITLY LOST

   The most common `this` bug: the function loses its implicit binding
   and falls back to DEFAULT binding.

   Case 1: assigning the method to a variable
   ============================================================ */

console.log("--- Implicitly lost: alias ---");
globalThis.a = "oops, global";
var objLost = {
    a: 2,
    foo: foo,
};
var bar = objLost.foo; // just a reference to the foo FUNCTION itself
bar(); // "oops, global"

/*
   bar looks like a reference to objLost.foo, but it is really a reference
   to foo. The call-site is bar() -> a plain call -> default binding.
*/

/* Case 2: passing the method as a callback */

console.log("--- Implicitly lost: callback ---");
function doFoo(fn) {
    fn(); // <- this is the real call-site: a plain call
}
doFoo(objLost.foo); // "oops, global"

/*
   Passing a function as an argument is just an implicit assignment
   (fn = objLost.foo), so it is the same as the alias case.
   The call-site fn() is a plain call -> default binding.
   (It's not about "running in the global scope" — scope has nothing to do
   with `this`. It's that nothing is before the dot at the call-site.)

   Same thing happens with built-ins:
       setTimeout(objLost.foo, 100); // "oops, global"
*/


/* ============================================================
   CALL, APPLY AND BIND — INTRO

   Every function has these three methods. They let YOU decide what `this`
   is (this is rule 3, explicit binding — more in 3_three.js).

                 runs now?   arguments             returns
     call        yes         listed one by one     the function's result
     apply       yes         as ONE array          the function's result
     bind        NO          listed (pre-filled)   a NEW function

   Memory trick: Apply = Array, Call = Comma.
   ============================================================ */

console.log("--- call ---");
// fn.call(thisArg, arg1, arg2, ...)
const person1 = { name: "Alice" };
const person2 = { name: "Bob" };

function introduce(greeting) {
    console.log(`${greeting}, I'm ${this.name}.`);
}
introduce.call(person1, "Hi");    // Hi, I'm Alice.
introduce.call(person2, "Hello"); // Hello, I'm Bob.

console.log("--- apply ---");
// fn.apply(thisArg, [argsArray])
function sum(a, b, c) {
    return a + b + c;
}
const numbers = [1, 2, 3];
console.log(sum.apply(null, numbers)); // 6 -> same as sum.call(null, 1, 2, 3)

console.log("--- bind ---");
// const newFn = fn.bind(thisArg, arg1, arg2, ...)  -> does NOT run fn
const personObj = {
    name: "Alice",
    greet() {
        console.log(`Hello, ${this.name}!`);
    },
};
const greetLater = personObj.greet.bind(personObj);
setTimeout(greetLater, 0); // Hello, Alice! (would be lost without bind)

/*
   Classic browser use (fixes the "implicitly lost" problem above):

       const button = document.querySelector("button");
       button.addEventListener("click", personObj.greet.bind(personObj));
       // without bind, `this` inside greet would be the button element
*/


/* ============================================================
   APPLY TODAY: SPREAD REPLACED MOST OF ITS USES
   ============================================================ */

console.log("--- apply vs spread ---");
const arr = [3, 9, 4];
console.log(Math.max.apply(null, arr)); // 9 -> old way
console.log(Math.max(...arr));          // 9 -> modern way


/* ============================================================
   METHOD BORROWING (a common real use of call)

   Use a method that belongs to one object on a different value.
   ============================================================ */

console.log("--- Method borrowing ---");
function argsToArray() {
    // `arguments` is array-LIKE (has length + indexes) but has no .slice
    return Array.prototype.slice.call(arguments);
}
console.log(argsToArray(1, 2, 3)); // [ 1, 2, 3 ]

console.log(Object.prototype.toString.call(null)); // [object Null]
console.log(Object.prototype.toString.call([]));   // [object Array]
