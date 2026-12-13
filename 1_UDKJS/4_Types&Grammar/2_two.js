// Run with: node 2_two.js
// Chapter 2 — Values (part 2: special values, value vs reference) + Chapter 3 — Natives

/* ============================================================
   null vs undefined

   - undefined : "no value yet" (declared, not assigned; missing
                 property; function with no return)
   - null      : "empty on purpose" — a value YOU assign

   undefined is technically an IDENTIFIER (a global property),
   null is a KEYWORD.
   ============================================================ */

console.log("--- null vs undefined ---");
let notSet;
const obj = {};
function noReturn() {}
console.log(notSet, obj.missing, noReturn()); // undefined undefined undefined
console.log(typeof undefined, typeof null);   // undefined object

/*
   The global undefined is read-only, but undefined is not a keyword,
   so a LOCAL variable can be named undefined. Never do that.
*/


/* ============================================================
   NaN

   NaN = result of a numeric operation that has no valid numeric result.
   Not "any operation with a non-number": JS tries to COERCE first.
   "6" / 2 is 3, not NaN. 2 / "foo" is NaN because "foo" -> NaN.
   ============================================================ */

console.log("--- NaN ---");
console.log("6" / 2);      // 3   -> "6" coerced to 6
console.log(2 / "foo");    // NaN -> "foo" coerced to NaN
console.log(typeof NaN);   // number

console.log(NaN === NaN);  // false -> the only value not equal to itself

console.log("--- isNaN vs Number.isNaN ---");
console.log(isNaN("foo"));        // true  <- WRONG answer: "foo" is a string, not NaN
console.log(Number.isNaN("foo")); // false <- correct: no coercion
console.log(Number.isNaN(2 / "foo")); // true
/*
   The global isNaN coerces its argument first ("is it NaN AFTER
   converting to a number?"). Number.isNaN (ES6) does not.
   Always use Number.isNaN.
*/


/* ============================================================
   INFINITY AND -0
   ============================================================ */

console.log("--- Infinity ---");
console.log(1 / 0, -1 / 0); // Infinity -Infinity
console.log(0 / 0);         // NaN (not Infinity)
console.log(Infinity === Infinity); // true -> === works fine for Infinity

console.log("--- -0 ---");
const negZero = 0 / -3;
console.log(negZero);             // -0
console.log(negZero === 0);       // true  -> === can't tell -0 from 0
console.log(String(negZero));     // 0     -> stringifying hides the sign
console.log(Object.is(negZero, -0), Object.is(negZero, 0)); // true false


console.log("--- Object.is ---");
console.log(Object.is(NaN, NaN)); // true  (=== says false)
console.log(Object.is(0, -0));    // false (=== says true)
/*
   Object.is is only needed for those TWO cases: NaN and -0.
   For everything else, === gives the same result.
*/


/* ============================================================
   VALUE vs REFERENCE

   - Primitives (string, number, boolean, null, undefined, symbol,
     bigint) are always COPIED.
   - Objects (incl. arrays and functions) are held by REFERENCE:
     the variable holds a reference, and copying the variable copies
     the REFERENCE, not the object.

   You can't control this: the TYPE of the value decides it.
   ============================================================ */

console.log("--- Primitives are copied ---");
let n1 = 2;
let n2 = n1;
n2++;
console.log(n1, n2); // 2 3

console.log("--- Objects: copying the reference ---");
const a = [1, 2, 3];
const b = a;          // b points to the SAME array
b.push(4);
console.log(a);       // [ 1, 2, 3, 4 ]

console.log("--- Reassigning breaks the link ---");
let c = [1, 2, 3];
let d = c;
d = [9, 9];           // d now points to a NEW array
console.log(c, d);    // [ 1, 2, 3 ] [ 9, 9 ]

console.log("--- Passing an object to a function ---");
/*
   WATCH OUT: JS is NOT pass-by-reference. Everything is passed BY
   VALUE — for objects, the value happens to be a reference
   ("call by sharing").
   - MUTATING the object inside the function -> caller sees it
   - REASSIGNING the parameter inside        -> caller doesn't see it
*/
function change(list) {
    list.push(4);  // mutate: affects the caller's array
    list = [0];    // reassign: only the local parameter changes
    list.push(5);
}
const arr = [1, 2, 3];
change(arr);
console.log(arr);  // [ 1, 2, 3, 4 ]

/*
   To modify a copy instead of the original, pass a copy:
   change([...arr])  or  change(arr.slice())  (shallow copy)
*/


/* ============================================================
   NATIVES (built-in constructors)

   String, Number, Boolean, Array, Object, Function, RegExp, Date,
   Error, Symbol, BigInt

   With `new`, String / Number / Boolean create a WRAPPER OBJECT
   around the primitive. Almost never what you want.
   Without `new`, they CONVERT (explicit coercion, 4_four.js).
   ============================================================ */

console.log("--- Wrapper objects ---");
const wrapped = new String("hello");
console.log(typeof wrapped);                        // object
console.log(wrapped instanceof String);             // true
console.log(Object.prototype.toString.call(wrapped)); // [object String]
console.log(typeof String(42));                     // string -> no new = conversion


console.log("--- Wrapper objects are always truthy ---");
const falseObj = new Boolean(false);
if (falseObj) {
    console.log("runs! an object is truthy even if it wraps false");
}

console.log("--- Symbol and BigInt can't use new ---");
try {
    new Symbol("x");
} catch (err) {
    console.log(err.name);   // TypeError
}

console.log("--- Auto-boxing ---");
/*
   "abc".length works on a primitive because JS temporarily wraps it
   in a String object to read the property. 
   So you never need new String() to call methods.
*/
console.log("abc".length, "abc".toUpperCase()); // 3 ABC
