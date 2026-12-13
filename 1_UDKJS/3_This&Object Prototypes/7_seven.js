// Run with: node 7_seven.js
// Chapter 3 — Objects (part 2: arrays, copying, property descriptors, immutability)

/* ============================================================
   ARRAYS ARE OBJECTS

   Arrays are objects with numeric indexes and a special `length`.
   You CAN add named (string) properties to an array, but they don't
   count as elements and don't change `length`.
   ============================================================ */

console.log("--- Named properties on an array ---");
let arr = [1, 2, 3];
console.log(typeof arr); // object

arr.baz = "qux";
console.log(arr.length); // 3 -> baz is not an element
console.log(arr.baz);    // qux

/*
   Trap: if the "name" looks like a number, it is treated as an INDEX.
*/

console.log("--- A numeric-looking string key becomes an index ---");
arr["3"] = 4;
console.log(arr.length); // 4 -> "3" was treated as index 3
console.log(arr);        // [ 1, 2, 3, 4, baz: 'qux' ]


/* ============================================================
   DUPLICATING OBJECTS

   Copying is ambiguous: should nested objects be shared (shallow copy)
   or copied too (deep copy)? What about functions or circular references?

   Shallow copy: top-level properties are copied, nested objects are
   SHARED between the original and the copy.
   ============================================================ */

console.log("--- Shallow copy: Object.assign / spread ---");
const original = { name: "Abdo", address: { city: "Cairo" } };

const copyAssign = Object.assign({}, original);
const copySpread = { ...original }; // modern equivalent

copyAssign.name = "Changed";
copyAssign.address.city = "Giza"; // nested object is shared!

console.log(original.name);         // Abdo  -> top level is a real copy
console.log(original.address.city); // Giza  -> nested object was shared
console.log(copySpread.address === original.address); // true

/*
   Object.assign(target, ...sources):
   - goes over each source's OWN ENUMERABLE properties
   - copies them to the target with simple assignment (=)
   So it does NOT copy property descriptors: a getter is CALLED and its
   current value is copied, and non-enumerable properties are skipped.
*/

console.log("--- Object.assign runs getters instead of copying them ---");
const withGetter = {
    get now() {
        return "computed value";
    },
};
const assigned = Object.assign({}, withGetter);
console.log(Object.getOwnPropertyDescriptor(assigned, "now"));
// { value: 'computed value', writable: true, ... } -> just a plain value now

/*
   Deep copy:
   1. Old trick: JSON.parse(JSON.stringify(obj))
      Loses functions and undefined, turns Dates into strings,
      and throws on circular references.
   2. Modern: structuredClone(obj) (browsers + Node 17+)
      Handles Dates, Maps, Sets and circular references.
      Still can't clone functions (throws).
*/

console.log("--- Deep copy: JSON trick vs structuredClone ---");
const deepSource = {
    date: new Date(0),
    nested: { x: 1 },
    nothing: undefined,
};
const jsonCopy = JSON.parse(JSON.stringify(deepSource));
console.log(typeof jsonCopy.date, "nothing" in jsonCopy); // string false

const cloneCopy = structuredClone(deepSource);
console.log(cloneCopy.date instanceof Date, "nothing" in cloneCopy); // true true
console.log(cloneCopy.nested === deepSource.nested); // false -> really copied

const circular = { name: "loop" };
circular.self = circular;
console.log(structuredClone(circular).self.name); // loop -> no crash


/* ============================================================
   PROPERTY DESCRIPTORS

   Every property has hidden settings ("flags"):
   - value
   - writable     : can the value be changed?
   - enumerable   : does it show up in for...in / Object.keys()?
   - configurable : can it be deleted or have its descriptor changed?

   Read them:  Object.getOwnPropertyDescriptor(obj, "prop")
   Set them:   Object.defineProperty(obj, "prop", { ... })

   Normal properties default to all true.
   Properties made with defineProperty default to all FALSE
   for any flag you don't mention.
   ============================================================ */

console.log("--- Reading a descriptor ---");
const descObj = { a: 2 };
console.log(Object.getOwnPropertyDescriptor(descObj, "a"));
// { value: 2, writable: true, enumerable: true, configurable: true }

console.log("--- writable: false ---");
Object.defineProperty(descObj, "b", {
    value: 3,
    writable: false,
    enumerable: true,
    configurable: true,
});
descObj.b = 100;    // fails SILENTLY in non-strict mode
console.log(descObj.b); // 3

(function () {
    "use strict";
    try {
        descObj.b = 100; // strict mode -> TypeError
    } catch (err) {
        console.log(err.name + ": " + err.message);
    }
})();

console.log("--- configurable: false (one-way!) ---");
Object.defineProperty(descObj, "c", {
    value: 4,
    writable: true,
    enumerable: true,
    configurable: false,
});
delete descObj.c;       // fails silently (TypeError in strict mode)
console.log(descObj.c); // 4 -> still there

try {
    Object.defineProperty(descObj, "c", { configurable: true }); // can't undo
} catch (err) {
    console.log(err.name + ": " + err.message); // TypeError
}
/*
   One small exception: with configurable: false you can still change
   writable from true to false (but never back to true).
*/

console.log("--- enumerable: false ---");
Object.defineProperty(descObj, "hidden", {
    value: "secret",
    enumerable: false,
});
console.log(Object.keys(descObj));  // [ 'a', 'b', 'c' ] -> hidden is not listed
console.log(descObj.hidden);        // secret -> but it still exists
console.log("hidden" in descObj);   // true


/* ============================================================
   IMMUTABILITY

   All of these are SHALLOW: they only affect the object's own
   properties. If a property points to another object, that inner object
   can still be changed.

                       add props   delete props   change values
   preventExtensions   no          yes            yes
   seal                no          no             yes
   freeze              no          no             no

   Attempts to break the rules fail silently in non-strict mode,
   and throw a TypeError in strict mode.
   ============================================================ */

console.log("--- preventExtensions ---");
const ext = Object.preventExtensions({ a: 1 });
ext.b = 2;      // ignored
ext.a = 10;     // allowed
delete ext.a;   // allowed
console.log(ext); // {}

console.log("--- seal ---");
const sealed = Object.seal({ a: 1 });
sealed.b = 2;     // ignored
delete sealed.a;  // ignored
sealed.a = 10;    // allowed
console.log(sealed); // { a: 10 }

console.log("--- freeze ---");
const frozen = Object.freeze({ a: 1, inner: { x: 1 } });
frozen.a = 10;        // ignored
frozen.inner.x = 99;  // ALLOWED -> freeze is shallow!
console.log(frozen);  // { a: 1, inner: { x: 99 } }

/*
   For a fully frozen object, you must freeze every nested object too
   ("deep freeze") by walking the object recursively.
*/
