// Run with: node 8_eight.js
// Chapter 3 — Objects (part 3: [[Get]]/[[Put]], getters/setters, existence, iteration)

/* ============================================================
   [[Get]] AND [[Put]]

   obj.a is not a simple "look up a". It runs an internal operation:
   - [[Get]] when READING a property:
       look on the object -> then up the prototype chain -> if never found,
       return undefined (no ReferenceError, unlike variables)
   - [[Put]] when ASSIGNING a property:
       checks if it's a setter, if it's writable, etc., then sets the value

   Getters and setters (ES5) let you override [[Get]] / [[Put]]
   for ONE property.
   ============================================================ */

console.log("--- Missing property vs missing variable ---");
const plain = { a: undefined };
console.log(plain.a); // undefined (exists, value is undefined)
console.log(plain.b); // undefined (doesn't exist) -> same output!
// (see "existence" below for how to tell them apart)


/* ============================================================
   GETTERS AND SETTERS
   ============================================================ */

console.log("--- Getter + setter ---");
const temp = {
    _celsius: 25,
    get fahrenheit() {
        return this._celsius * 9 / 5 + 32; // computed on every read
    },
    set fahrenheit(f) {
        this._celsius = (f - 32) * 5 / 9;  // runs on every assignment
    },
};
console.log(temp.fahrenheit); // 77
temp.fahrenheit = 212;
console.log(temp._celsius);   // 100

console.log("--- Getter only = read-only property ---");
const readOnly = {
    get prop() {
        return "value";
    },
};
readOnly.prop = "newValue"; // fails SILENTLY in non-strict mode
console.log(readOnly.prop); // value

(function () {
    "use strict";
    try {
        readOnly.prop = "newValue"; // strict mode -> TypeError
    } catch (err) {
        console.log(err.name + ": " + err.message);
    }
})();

/*
   Rule of thumb: always define BOTH a getter and a setter
   (or neither), otherwise behavior can be surprising.
*/


/* ============================================================
   EXISTENCE: in vs hasOwnProperty

   - "prop" in obj           -> on the object OR anywhere in its prototype chain
   - obj.hasOwnProperty(p)   -> ONLY on the object itself
   - Object.hasOwn(obj, p)   -> modern, safer version of hasOwnProperty
                                (works even for Object.create(null) objects)
   ============================================================ */

console.log("--- in vs hasOwnProperty ---");
const parent = { prop: "value" };
console.log("prop" in parent);              // true
console.log(parent.hasOwnProperty("prop")); // true

const child = Object.create(parent); // child delegates to parent (10_ten.js)
console.log("prop" in child);               // true  -> found on the chain
console.log(child.hasOwnProperty("prop"));  // false -> not child's own
console.log(Object.hasOwn(child, "prop"));  // false

console.log("--- `in` checks NAMES (keys), not values ---");
let nums = [10, 2, 3];
console.log(2 in nums);  // true  -> index 2 exists
console.log(10 in nums); // false -> there is no index 10
console.log(nums.includes(10)); // true -> use includes() for values


/* ============================================================
   ENUMERABLE

   enumerable: true  -> shows up in for...in and Object.keys()
   enumerable: false -> hidden from them, but still exists
   ============================================================ */

console.log("--- Enumerable vs non-enumerable ---");
const en = {};
Object.defineProperty(en, "a", { value: 1, enumerable: true });
Object.defineProperty(en, "b", { value: 2, enumerable: false });

for (const key in en) {
    console.log(key); // a   (b is skipped)
}
console.log("b" in en);                      // true -> b still exists
console.log(en.propertyIsEnumerable("b"));   // false
console.log(Object.keys(en));                // [ 'a' ]
console.log(Object.getOwnPropertyNames(en)); // [ 'a', 'b' ] -> all own names


/* ============================================================
   ITERATION

   for...in loops over enumerable property NAMES, including ones
   inherited through the prototype chain. That's why it's a bad fit for
   arrays — use a normal for loop, for...of, or array methods.
   ============================================================ */

console.log("--- for...in also visits inherited properties ---");
const base = { inherited: true };
const derived = Object.create(base);
derived.own = true;
for (const key in derived) {
    console.log(key); // own, inherited
}

/*
   Array helper methods (ES5) take a callback:
   - forEach : runs for every value, ignores what the callback returns
   - every   : stops as soon as the callback returns a falsy value
   - some    : stops as soon as the callback returns a truthy value
*/

console.log("--- forEach / every / some ---");
const list = [1, 2, 3, 4];
list.forEach((n) => console.log("forEach", n)); // 1 2 3 4

list.every((n) => {
    console.log("every", n);
    return n < 2; // false at n = 2 -> stops
}); // logs 1, 2

list.some((n) => {
    console.log("some", n);
    return n === 3; // true at n = 3 -> stops
}); // logs 1, 2, 3

/*
   Property ORDER
   The book (2014) says object key order is not guaranteed.
   That's OUTDATED. Since ES2015 (and fully since ES2020 for for...in),
   the order is defined:
   1. integer-like keys, in ascending numeric order
   2. then string keys, in insertion order
   3. (Symbol keys, in insertion order, for methods that include them)
*/

console.log("--- Key order is defined today ---");
const ordered = { b: 1, 2: "two", a: 2, 1: "one" };
console.log(Object.keys(ordered)); // [ '1', '2', 'b', 'a' ]


/* ============================================================
   for...of AND ITERATORS

   for...of loops over VALUES. Behind the scenes it:
   1. gets an iterator from the object's @@iterator (Symbol.iterator)
   2. calls next() on it again and again
   3. stops when next() returns { done: true }
   ============================================================ */

console.log("--- for...of ---");
for (const v of [1, 2, 3]) {
    console.log(v); // 1 2 3
}

console.log("--- What for...of does by hand ---");
var myArray = [1, 2, 3];
var it = myArray[Symbol.iterator]();
console.log(it.next()); // { value: 1, done: false }
console.log(it.next()); // { value: 2, done: false }
console.log(it.next()); // { value: 3, done: false }
console.log(it.next()); // { value: undefined, done: true }

/*
   Plain objects have no built-in @@iterator, so for...of on them throws.
   You can add your own (defineProperty keeps it non-enumerable).
*/

console.log("--- Custom iterator on a plain object ---");
var myObject = { a: 2, b: 3 };
Object.defineProperty(myObject, Symbol.iterator, {
    enumerable: false,
    writable: false,
    configurable: true,
    value: function () {
        var o = this;
        var idx = 0;
        var ks = Object.keys(o);
        return {
            next: function () {
                return {
                    value: o[ks[idx++]],
                    done: idx > ks.length,
                };
            },
        };
    },
});
for (const v of myObject) {
    console.log(v); // 2 3
}
