// Run with: node 5_five.js
// Chapter 2 — this All Makes Sense Now! (part 4: binding exceptions + lexical this)

/* ============================================================
   IGNORED `this`

   If you pass null or undefined as thisArg to call / apply / bind:
   - non-strict function: they are ignored and DEFAULT binding is used
     (`this` becomes the global object)
   - strict function: `this` is exactly null / undefined

   People pass null when they don't care about `this` and only want
   to spread arguments (apply) or pre-fill arguments (bind).
   ============================================================ */

console.log("--- null as thisArg ---");
function sum(a, b) {
    return a + b;
}
console.log(sum.call(null, 1, 2)); // 3 -> `this` not used, so null is fine

function whatIsThis() {
    return this === globalThis ? "global object" : this;
}
function whatIsThisStrict() {
    "use strict";
    return this;
}
console.log(whatIsThis.call(null));       // global object (null was ignored)
console.log(whatIsThisStrict.call(null)); // null (passed as is)


/* ============================================================
   PARTIAL APPLICATION vs CURRYING (don't mix them up!)

   bind(null, 1) pre-fills the first argument.
   That is called PARTIAL APPLICATION, not currying.

   - Partial application: fix SOME arguments now, pass the rest later
     (the rest can be several arguments in one call).
   - Currying: turn f(a, b, c) into f(a)(b)(c) — exactly ONE argument
     per call.

   Interviewers ask about both and expect you to know the difference.
   ============================================================ */

console.log("--- Partial application with bind ---");
var add1 = sum.bind(null, 1);
console.log(add1(2)); // 3

console.log("--- Currying ---");
const curriedSum3 = (a) => (b) => (c) => a + b + c;
console.log(curriedSum3(1)(2)(3)); // 6


/* ============================================================
   SAFER `this`: THE "DMZ" OBJECT

   Danger of passing null (non-strict): if the function DOES use `this`
   (maybe a library function you didn't write), it will read or write
   the GLOBAL object by accident.

   Safer: pass a totally empty object, so any accidental `this` use
   hits that throwaway object instead of the global object.
   The book calls it a "DMZ" (de-militarized zone) object and names it ø.

   Its job is to PROTECT the global object — it does not represent it.

   Object.create(null) is "more empty" than {}: it has no prototype at all,
   so it doesn't even inherit from Object.prototype (see 10_ten.js).

   (In modern code, many people just pass null and keep their code in
   strict mode, where null can't leak into the global object.)
   ============================================================ */

console.log("--- Accidental global write with null ---");
function setFlag() {
    this.leaked = true; // the author assumed `this` would be an object
}
setFlag.call(null);
console.log(globalThis.leaked); // true -> the global object got polluted!

console.log("--- DMZ object keeps it contained ---");
var ø = Object.create(null);
function setFlag2() {
    this.leaked2 = true;
}
setFlag2.call(ø);
console.log(globalThis.leaked2); // undefined -> global object is safe
console.log(ø.leaked2);          // true -> written into the throwaway object

var addOne = sum.bind(ø, 1); // same partial application, safer
console.log(addOne(2)); // 3


/* ============================================================
   INDIRECTION

   You can accidentally create an "indirect reference" to a function.
   The most common case: the result of an ASSIGNMENT expression.
   ============================================================ */

console.log("--- Indirection ---");
globalThis.a = 2;
function foo() {
    console.log(this.a);
}
var o = { a: 3, foo: foo };
var p = { a: 4 };

o.foo();          // 3
(p.foo = o.foo)(); // 2

/*
   The value of the assignment expression (p.foo = o.foo) is just a
   reference to the foo FUNCTION. So the call-site is effectively foo(),
   not p.foo() or o.foo() -> default binding.
*/


/* ============================================================
   LEXICAL `this` (ARROW FUNCTIONS)

   Arrow functions do NOT follow the 4 rules.
   They don't have their own `this` — they use the `this` of the
   surrounding (enclosing) scope at the moment they are CREATED.
   ============================================================ */

console.log("--- Arrow functions take `this` from the outer function ---");
function makeArrow() {
    return () => {
        console.log(this.a); // `this` of makeArrow's call
    };
}
var obj1 = { a: 2 };
var obj2 = { a: 3 };

var arrow = makeArrow.call(obj1); // makeArrow runs with this = obj1
arrow.call(obj2); // 2 -> NOT 3: call can't change an arrow's `this`

/*
   The arrow captured `this` when makeArrow was called (obj1).
   Nothing can change it afterwards:
   - call / apply / bind can't change it (bind can still pre-fill arguments)
   - new can't be used with an arrow at all -> TypeError
*/

console.log("--- Arrow functions can't be used with new ---");
const ArrowCtor = () => {};
try {
    new ArrowCtor();
} catch (err) {
    console.log(err.name + ": " + err.message); // TypeError
}

/*
   Classic use: callbacks inside methods (replaces `var self = this`).
*/

console.log("--- Arrow in a callback keeps the method's `this` ---");
const timer = {
    label: "my timer",
    start() {
        setTimeout(() => {
            console.log(this.label); // `this` from start() -> timer
        }, 0);
    },
};
timer.start(); // my timer (printed last)
