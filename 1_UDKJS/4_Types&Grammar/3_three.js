// Run with: node 3_three.js
// Chapter 4 — Coercion (part 1: ToString, JSON, ToNumber, ToPrimitive, ToBoolean)

/* ============================================================
   WHAT IS COERCION?

   Converting a value from one type to another.
   - explicit coercion (type casting): obvious from the code
   - implicit coercion: a side effect of another operation

   let b = a + "";      // implicit (string as a side effect of +)
   let c = String(a);   // explicit

   "Obvious" is relative: what's explicit to you may be implicit to
   someone who doesn't know the rule.

   Every coercion uses 3 internal operations:
   ToString, ToNumber, ToBoolean (+ ToPrimitive for objects).
   ============================================================ */


/* ============================================================
   ToString
   ============================================================ */

console.log("--- ToString on primitives ---");
console.log(String(null), String(undefined), String(true)); // null undefined true
console.log(String(42), String(-0), String(1e21));          // 42 0 1e+21
console.log(String([1, 2, 3]));     // 1,2,3
console.log(String([]));            // ""  (empty string, prints nothing)
console.log(String({}));            // [object Object]

/*
   WATCH OUT: String(null) works, but null.toString() THROWS.
   null and undefined have no wrapper object, so they have no methods.
*/
try {
    null.toString();
} catch (err) {
    console.log(err.name + ": " + err.message);
    // TypeError: Cannot read properties of null (reading 'toString')
}
console.log(String(null)); // null -> String() is the safe way


/* ============================================================
   JSON.stringify

   Not exactly coercion, but closely related (it uses ToString rules
   for some values).

   JSON-safe: values that can be represented in JSON.
   NOT JSON-safe: undefined, functions, symbols, circular references.
   ============================================================ */

console.log("--- JSON.stringify basics ---");
console.log(JSON.stringify(42));       // 42
console.log(JSON.stringify("foo"));    // "foo"  (quotes are part of the string)
console.log(JSON.stringify(null));     // null
console.log(JSON.stringify([1, 2, 3])); // [1,2,3]

console.log("--- Non-JSON-safe values ---");
console.log(JSON.stringify(undefined));       // undefined (not a string!)
console.log(JSON.stringify(function () {}));  // undefined
console.log(JSON.stringify([1, undefined, function () {}, Symbol()])); // [1,null,null,null]
console.log(JSON.stringify({ a: 1, b: undefined, c() {} }));          // {"a":1}
/*
   - At the top level: returns undefined
   - Inside an ARRAY: replaced by null (to keep the positions)
   - Inside an OBJECT: the property is OMITTED
*/

console.log("--- NaN and Infinity become null ---");
console.log(JSON.stringify({ x: NaN, y: Infinity })); // {"x":null,"y":null}

console.log("--- Circular references throw ---");
const circular = { name: "loop" };
circular.self = circular;
try {
    JSON.stringify(circular);
} catch (err) {
    console.log(err.name); // TypeError
}

console.log("--- toJSON: control what gets stringified ---");
/*
   If an object has a toJSON method, JSON.stringify calls it first and
   stringifies its RESULT. Use it to return a JSON-safe version.
   (toJSON returns a value to stringify, NOT a JSON string.)
*/
const withToJSON = {
    a: 1,
    secret: "hide me",
    toJSON() {
        return { a: this.a };
    },
};
console.log(JSON.stringify(withToJSON)); // {"a":1}
console.log(JSON.stringify(new Date(0))); // "1970-01-01T00:00:00.000Z" (Date has toJSON)

/*
   JSON.stringify(value, replacer, space):
   - replacer: an array of keys to keep, or a function (key, value) that
     returns undefined to drop a key
   - space: indentation for pretty printing: JSON.stringify(obj, null, 2)
*/


/* ============================================================
   ToNumber
   ============================================================ */

console.log("--- ToNumber on primitives ---");
console.log(Number(true), Number(false)); // 1 0
console.log(Number(null));                // 0    <- null -> 0
console.log(Number(undefined));           // NaN  <- undefined -> NaN
console.log(Number(""), Number("  "));    // 0 0  <- empty/whitespace string -> 0
console.log(Number("42"), Number(" 42 ")); // 42 42
console.log(Number("42px"));              // NaN  <- any invalid character -> NaN
console.log(Number("0x10"));              // 16   <- hex literal syntax is allowed


/* ============================================================
   ToPrimitive (objects -> primitive)

   Before converting an object to a number or string, JS converts it to
   a PRIMITIVE first, using valueOf() and toString():

   - hint "number" (math, Number(), most operators):
       1. valueOf()  -> use it if it returns a primitive
       2. toString() -> use it if it returns a primitive
       3. otherwise TypeError
   - hint "string" (String(), template literals):
       same, but toString() FIRST, then valueOf()

   For plain objects and arrays, valueOf() returns the object itself
   (not a primitive), so toString() decides.
   ============================================================ */

console.log("--- [] and {} to numbers ---");
console.log(Number([]));        // 0   -> [].toString() = ""  -> 0
console.log(Number([42]));      // 42  -> "42" -> 42
console.log(Number([1, 2]));    // NaN -> "1,2" -> NaN
console.log(Number({}));        // NaN -> "[object Object]" -> NaN

console.log("--- Custom valueOf / toString ---");
const custom = {
    valueOf() {
        return 42;
    },
    toString() {
        return "five";
    },
};
console.log(Number(custom)); // 42   -> hint number: valueOf first
console.log(String(custom)); // five -> hint string: toString first



/* ============================================================
   ToBoolean

   The FALSY list (memorize it — everything else is truthy):
   false, 0, -0, 0n, NaN, "" (empty string), null, undefined

   (The book's list doesn't have 0n because bigint came later.)
   ============================================================ */

console.log("--- Falsy values ---");
console.log([false, 0, -0, 0n, NaN, "", null, undefined].map(Boolean).join(" "));
// false false false false false false false false

console.log("--- Truthy values that look falsy ---");
console.log(Boolean("0"), Boolean("false"), Boolean(" ")); // true true true
console.log(Boolean([]), Boolean({}), Boolean(function () {})); // true true true

console.log("--- Wrapper objects are truthy ---");
const fakeFalse = new Boolean(false);
const fakeZero = new Number(0);
const fakeEmpty = new String("");
console.log(Boolean(fakeFalse && fakeZero && fakeEmpty)); // true
/*
   WATCH OUT: every OBJECT is truthy, including new Boolean(false).
   (The original note said "Boolean(false) will return true" — wrong:
   Boolean(false) is false. It's Boolean(new Boolean(false)) that's true.)
*/
console.log(Boolean(false), Boolean(new Boolean(false))); // false true
