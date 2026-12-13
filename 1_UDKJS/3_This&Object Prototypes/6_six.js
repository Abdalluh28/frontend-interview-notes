// Run with: node 6_six.js
// Chapter 3 — Objects (part 1: syntax, types, contents)

/* ============================================================
   TWO WAYS TO CREATE AN OBJECT

   1. Declarative (literal) form — what you'll use 99% of the time
   2. Constructed form — new Object()

   They produce the same kind of object. The only difference is that with
   the literal form you can add many properties at once, while with
   new Object() you add them one by one.
   ============================================================ */

console.log("--- Literal vs constructed ---");
let literalObj = {
    a: 1,
    b: 2,
};

let constructedObj = new Object();
constructedObj.a = 1;
constructedObj.b = 2;

console.log(literalObj, constructedObj); // { a: 1, b: 2 } { a: 1, b: 2 }


/* ============================================================
   TYPES

   The book lists 6 primary types:
       string, number, boolean, null, undefined, object
   Modern JS adds 2 more primitives:
       symbol (ES6), bigint (ES2020)
   So today: 7 primitives + object.

   typeof null is "object" — a long-standing BUG in the language.
   null is NOT an object; it is its own primitive type.
   ============================================================ */

console.log("--- typeof null bug ---");
console.log(typeof null);                         // object (bug!)
console.log(Object.prototype.toString.call(null)); // [object Null] (the truth)


/* ============================================================
   BUILT-IN OBJECTS (String, Number, Boolean, Object, Function,
   Array, Date, RegExp, Error)

   These look like "classes" from other languages, but in JS they are
   just built-in FUNCTIONS that can be used as constructors with new.
   ============================================================ */

console.log("--- Primitive string vs String object ---");
var strPrimitive = "I am a string";
console.log(typeof strPrimitive);             // string
console.log(strPrimitive instanceof String);  // false

var strObject = new String("I am a string");
console.log(typeof strObject);                // object
console.log(strObject instanceof String);     // true
console.log(Object.prototype.toString.call(strObject)); // [object String]

/*
   A primitive string has no properties or methods.
   When you do strPrimitive.length or strPrimitive.toUpperCase(),
   JS automatically wraps (boxes) it in a temporary String object
   ONLY for that property access, then throws the wrapper away.
   So you almost never need new String(...) yourself.
*/

console.log("--- Auto-boxing on property access ---");
console.log(strPrimitive.length);        // 13
console.log(strPrimitive.toUpperCase()); // I AM A STRING


/* ============================================================
   CONTENTS: PROPERTIES

   An object holds property NAMES that point to where the values are.
   (The engine decides how values are actually stored in memory.)

   Two ways to access a property:
   - obj.a     -> "property access" (needs a valid identifier name)
   - obj["a"]  -> "key access" (any string works, and the key can be
                  computed from a variable)
   ============================================================ */

console.log("--- . vs [] ---");
let obj = {
    a: 1,
    "super-fun!": "yes",
};
console.log(obj.a, obj["a"]);  // 1 1
console.log(obj["super-fun!"]); // yes -> obj.super-fun! would be a syntax problem

const key = "a";
console.log(obj[key]); // 1 -> computed key, only possible with []


/* ============================================================
   PROPERTY NAMES ARE ALWAYS STRINGS (or Symbols)

   If you use anything else as a key, it is converted to a string first.
   (The only exception: Symbol keys stay Symbols.)
   ============================================================ */

console.log("--- Keys are converted to strings ---");
let myObj = {};

myObj[3] = "hello";     // key becomes "3"
myObj[true] = "bar";    // key becomes "true"
myObj[myObj] = "abdo";  // object -> String(myObj) -> "[object Object]"

console.log(myObj["3"]);               // hello -> same key as myObj[3]
console.log(myObj["true"]);            // bar
console.log(myObj["[object Object]"]); // abdo
console.log(Object.keys(myObj));       // [ '3', 'true', '[object Object]' ]

/*
   Trap: two DIFFERENT objects used as keys both become "[object Object]",
   so they overwrite each other. If you need objects as keys, use a Map.
*/

console.log("--- Two objects as keys collide ---");
const k1 = { id: 1 };
const k2 = { id: 2 };
const store = {};
store[k1] = "first";
store[k2] = "second"; // overwrites! both keys are "[object Object]"
console.log(store[k1]); // second

const map = new Map();
map.set(k1, "first");
map.set(k2, "second");
console.log(map.get(k1)); // first -> Map keeps real object keys
