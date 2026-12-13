// Run with: node 4_four.js
// Chapter 4 — Coercion (part 2: explicit coercion)

/* ============================================================
   STRING <-> NUMBER (explicit)

   String(x) and Number(x) WITHOUT new -> convert to a primitive.
   With new -> wrapper object (2_two.js). Don't use new.
   ============================================================ */

console.log("--- String() / Number() ---");
const a = 42;
const b = String(a);
const c = Number(b);
console.log(b, typeof b, c, typeof c); // 42 string 42 number
console.log(typeof new String(a));     // object -> don't do this

console.log("--- .toString() and unary + ---");
console.log(a.toString());    // 42 (a is boxed temporarily to call the method)
console.log(+"42", +"");      // 42 0
console.log(+" 3.5 ");        // 3.5
console.log(+"42px");         // NaN

/*
   WATCH OUT: 42.toString() is a SyntaxError because the dot is read as
   a decimal point (1_one.js), NOT because primitives can't have methods.
   a.toString() works fine through auto-boxing.
*/

console.log("--- unary + inside expressions ---");
const s = "2";
console.log(5 + +s);   // 7  (5 + (+s))
console.log(5 + s);    // 52 (string concatenation)
console.log(-s);       // -2
console.log(- -s);     // 2  (needs the space: --s is the decrement operator)

console.log("--- Date to number ---");
console.log(+new Date(0), new Date(0).getTime()); // 0 0 -> prefer getTime() / Date.now()


/* ============================================================
   ~ (BITWISE NOT)

   ~x converts x to a 32-bit integer, then flips all its bits.
   Result: ~x === -(x + 1)
   It does NOT just "flip the sign" — it flips the sign AND subtracts 1.

   ~-1 is 0, the only falsy result. The book used it with indexOf:
   ~str.indexOf(x) is truthy when found, 0 (falsy) when not found (-1).
   ============================================================ */

console.log("--- ~ ---");
console.log(~3, ~-3, ~-1, ~0); // -4 2 0 -1

const list = [1, 2, 3];
console.log(~list.indexOf(2), ~list.indexOf(4)); // -2 0

/*
   TODAY: use includes() instead. It's clearer and also finds NaN
   (indexOf can't, because it uses ===).
*/
console.log(list.includes(2), list.includes(4)); // true false
console.log([NaN].indexOf(NaN), [NaN].includes(NaN)); // -1 true



/* ============================================================
   PARSING vs COERCION

   - Number("42px") -> NaN  : the WHOLE string must be a number
   - parseInt("42px") -> 42 : reads left to right, stops at the first
                              invalid character
   ============================================================ */

console.log("--- parseInt vs Number ---");
console.log(parseInt("42px"), Number("42px"));   // 42 NaN
console.log(parseFloat("3.14abc"));               // 3.14
console.log(parseInt("abc42"));                   // NaN -> must START with a digit
console.log(parseInt(""), Number(""));            // NaN 0

console.log("--- radix (always pass it) ---");
console.log(parseInt("0x42"));       // 66 -> "0x" prefix still means hex
console.log(parseInt("42", 16));     // 66
console.log(parseInt("101", 2));     // 5
console.log(parseInt("08"));         // 8 -> ES5+: a leading 0 is NOT octal anymore
/*
   Old engines (pre-ES5) treated a leading "0" as octal, which is why
   people say "always pass the radix". Still good advice: parseInt(x, 10).
*/

console.log("--- parseInt coerces its argument to a STRING first ---");
console.log(parseInt(0.000008));    // 0
console.log(parseInt(0.0000008));   // 8  <- String(0.0000008) is "8e-7"
/*
   WATCH OUT: only pass STRINGS to parseInt. For numbers, use
   Math.trunc / Math.floor.
*/

console.log("--- Classic trap: map(parseInt) ---");
console.log(["1", "2", "3"].map(parseInt)); // [ 1, NaN, NaN ]
/*
   map passes (element, index, array). parseInt takes (string, radix).
   parseInt("1", 0) -> 1   (radix 0 = default 10)
   parseInt("2", 1) -> NaN (radix 1 is invalid)
   parseInt("3", 2) -> NaN ("3" is not a binary digit)
   Fix: .map(Number) or .map((s) => parseInt(s, 10))
*/
console.log(["1", "2", "3"].map(Number)); // [ 1, 2, 3 ]


/* ============================================================
   EXPLICIT BOOLEAN COERCION

   Boolean(x) or !!x (double negation).
   ! coerces to boolean AND flips it, so ! twice gives the plain boolean.
   ============================================================ */

console.log("--- Boolean() and !! ---");
console.log(Boolean(""), Boolean("hello")); // false true
console.log(!"hello", !!"hello");           // false true
console.log(!!0, !!"0", !![]);              // false true true