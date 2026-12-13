// Run with: node 5_five.js
// Chapter 4 — Coercion (part 3: implicit coercion, || and &&, symbols, == vs ===)

/* ============================================================
   IMPLICIT: NUMBER -> STRING with +

   The + rule:
   1. Convert both operands to primitives (ToPrimitive, hint "default")
   2. If EITHER primitive is a string -> string concatenation
   3. Otherwise -> numeric addition
   ============================================================ */

console.log("--- + with strings ---");
const a = 42;
const b = a + "";
console.log(b, typeof b);      // 42 string
console.log(a + b);            // 4242
console.log(1 + 2 + "3");      // 33  -> left to right: (1 + 2) + "3"
console.log("1" + 2 + 3);      // 123 -> ("1" + 2) + 3

console.log("--- + with arrays and objects ---");
console.log([1, 2] + [3, 4]);  // 1,23,4 -> "1,2" + "3,4"
console.log([] + []);          // ""     -> "" + ""  (prints an empty line)
console.log([] + {});          // [object Object]
console.log(1 + null);         // 1   -> null -> 0, no string involved
console.log(1 + undefined);    // NaN -> undefined -> NaN
console.log(true + true);      // 2

console.log("--- a + '' vs String(a) on objects ---");
/*
   + uses hint "default" -> valueOf() first, then toString().
   String() uses hint "string" -> toString() first.
   Usually the same result. Different when an object defines both:
*/
const both = {
    valueOf() {
        return 42;
    },
    toString() {
        return "5";
    },
};
console.log(both + "");    // 42
console.log(String(both)); // 5
console.log(`${both}`);    // 5  -> template literals use hint "string" too



/* ============================================================
   IMPLICIT: STRING -> NUMBER with - * /

   -, *, / and % are ONLY numeric, so both sides are coerced to numbers.
   Only + has the string special case.
   ============================================================ */

console.log("--- -, *, / ---");
console.log("42" - 0);      // 42
console.log("5" - 2);       // 3
console.log("5" + 2);       // 52 <- the classic pair
console.log("5" * "2");     // 10
console.log([3] - [2]);     // 1  -> "3" - "2" -> 3 - 2
console.log("abc" - 1);     // NaN


/* ============================================================
   IMPLICIT: TO BOOLEAN

   These force a boolean context:
   if (...), for (; ... ;), while (...), ? : (the test), ! , || and &&
   (the left side)
   ============================================================ */


/* ============================================================
   || AND && ARE "SELECTOR OPERATORS"

   They don't return true/false. They return ONE OF THE OPERANDS.
   - a || b : if a is truthy -> a, else -> b
   - a && b : if a is truthy -> b, else -> a
   Both short-circuit: the second operand isn't evaluated if not needed.
   ============================================================ */

console.log("--- || and && return operands ---");
const x = 42;
const y = "abc";
const z = null;
console.log(x || y); // 42
console.log(x && y); // abc
console.log(z || y); // abc
console.log(z && y); // null

console.log("--- Common uses ---");
function greet(name) {
    name = name || "guest";    // default value (old style)
    return "Hi " + name;
}
console.log(greet(), greet("Abdo")); // Hi guest Hi Abdo

const user = { name: "Abdo" };
console.log(user && user.name);      // Abdo -> "guard" pattern (today: user?.name)

console.log("--- WATCH OUT: || replaces EVERY falsy value ---");
function setVolume(v) {
    return v || 50;
}
console.log(setVolume(0));  // 50 <- bug! 0 is a valid volume
/*
   Use ?? (nullish coalescing, ES2020): it only replaces null/undefined.
*/
function setVolumeFixed(v) {
    return v ?? 50;
}
console.log(setVolumeFixed(0), setVolumeFixed(undefined)); // 0 50


/* ============================================================
   SYMBOL COERCION

   - Symbol -> string: EXPLICIT is allowed, IMPLICIT throws
   - Symbol -> number: never allowed (TypeError)
   - Symbol -> boolean: allowed, always true
   ============================================================ */

console.log("--- Symbol coercion ---");
const sym = Symbol("cool");
console.log(String(sym));      // Symbol(cool)
try {
    sym + "";
} catch (err) {
    console.log(err.name);     // TypeError
}
try {
    +sym;
} catch (err) {
    console.log(err.name);     // TypeError
}
console.log(Boolean(sym), !!sym); // true true


/* ============================================================
   == vs === (loose equality vs strict equality)

   WRONG: "== compares values, === compares values AND types"
   RIGHT: "== ALLOWS coercion, === DOESN'T"

   If both values have the SAME type, == and === behave identically.
   They only differ when the types are different.

   Always true for both == and ===:
   - NaN is never equal to anything, even itself
   - Objects (arrays, functions) are equal only to the SAME REFERENCE
   ============================================================ */

console.log("--- Same rules for both ---");
console.log(NaN == NaN, NaN === NaN);         // false false
// console.log({} == {}, [] === []);             // false false -> different objects
const ref = {};
console.log(ref == ref);                      // true -> same reference

/* ============================================================
   THE == ALGORITHM (when types differ)

   1. null == undefined -> true. Neither is == to anything else.
   2. number == string  -> string to number
   3. boolean == any    -> boolean to number FIRST (true -> 1, false -> 0)
   4. object == primitive -> object to primitive (ToPrimitive)
   Then compare again.
   ============================================================ */

console.log("--- 2) number vs string ---");
console.log("42" == 42);     // true -> Number("42") == 42

console.log("--- 3) boolean vs anything ---");
console.log(true == 42);     // false -> 1 == 42
console.log("42" == true);   // false -> "42" == 1 -> 42 == 1
console.log("1" == true);    // true  -> "1" == 1 -> 1 == 1

const str42 = "42";
if (str42 == true) {
    console.log("never runs");
}
if (str42) {
    console.log("runs: '42' is truthy"); // ToBoolean, not ==
}
/*
   WATCH OUT: "x == true" is NOT the same as "if (x)".
   == true converts true to 1, it doesn't check truthiness.
   Never compare with == true / == false.
*/

console.log("--- 1) null and undefined ---");
const nothing = null;
let notAssigned;
console.log(nothing == notAssigned);   // true
console.log(nothing == false);         // false
console.log(nothing == "");            // false
console.log(nothing == 0);             // false
/*
   This makes "x == null" a handy check for BOTH null and undefined.
*/
console.log(notAssigned == null);      // true

console.log("--- 4) object vs primitive ---");
console.log([42] == 42);         // true -> "42" == 42 -> 42 == 42
console.log(["a"] == "a");       // true
console.log(Object(42) == 42);   // true -> wrapper unwraps with valueOf

/*
   null and undefined have no wrapper objects. Object(null) creates an
   ordinary empty object, so it isn't == null.
*/
console.log(Object(null) == null); // false
