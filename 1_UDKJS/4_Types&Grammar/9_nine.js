// Run with: node 9_nine.js
// Gaps for interviews: numbers precision, bigint, ?? and ?., type checks,
// and a sheet of classic "predict the output" coercion puzzles
// (filled in after reviewing 1_one.js -> 8_eight.js)

/* ============================================================
   1. FLOATING POINT: 0.1 + 0.2 !== 0.3

   Numbers are binary floating point (IEEE 754). 0.1 and 0.2 can't be
   stored exactly in binary, so tiny errors appear.
   This is not a JS bug; every language with doubles has it.
   ============================================================ */

console.log("--- 0.1 + 0.2 ---");
console.log(0.1 + 0.2);           // 0.30000000000000004
console.log(0.1 + 0.2 === 0.3);   // false

console.log("--- Compare with a tolerance (Number.EPSILON) ---");
function almostEqual(a, b) {
    return Math.abs(a - b) < Number.EPSILON;
}
console.log(almostEqual(0.1 + 0.2, 0.3)); // true
/*
   For money: store CENTS as integers (1999 instead of 19.99), and only
   format with toFixed(2) for display.
*/
console.log((0.1 + 0.2).toFixed(2)); // 0.30 (a string, for display only)


/* ============================================================
   2. SAFE INTEGERS AND BIGINT

   Integers are exact only up to Number.MAX_SAFE_INTEGER (2^53 - 1).
   Above that, numbers lose precision silently.
   bigint (ES2020) holds integers of any size: add n at the end.
   ============================================================ */

console.log("--- MAX_SAFE_INTEGER ---");
console.log(Number.MAX_SAFE_INTEGER);              // 9007199254740991
console.log(Number.MAX_SAFE_INTEGER + 2);          // 9007199254740992 <- wrong (should end in 3)
console.log(Number.isSafeInteger(2 ** 53));        // false

console.log("--- bigint ---");
console.log(9007199254740991n + 2n);   // 9007199254740993n -> exact
console.log(typeof 10n);               // bigint
console.log(5n / 2n);                  // 2n -> integer division, decimals dropped
try {
    1n + 1;
} catch (err) {
    console.log(err.name);             // TypeError -> no implicit mixing with number
}
console.log(1n + BigInt(1), Number(2n) + 1); // 2n 3 -> convert explicitly
console.log(1n == 1, 1n === 1);        // true false -> different types
/*
   Real-world use: very large IDs (e.g. from databases or Twitter/X APIs)
   that come as strings, which break if parsed into a regular number.
*/


/* ============================================================
   3. ?? AND ?. (ES2020)

   ?? (nullish coalescing): use the right side ONLY if the left is
      null or undefined. Unlike ||, it keeps 0, "" and false.
   ?. (optional chaining): stop and return undefined if the value
      before ?. is null or undefined, instead of throwing.
   ============================================================ */

console.log("--- || vs ?? ---");
const settings = { volume: 0, title: "", muted: false };
console.log(settings.volume || 50, settings.volume ?? 50); // 50 0
console.log(settings.title || "Untitled", settings.title ?? "Untitled"); // Untitled  (then "" -> prints nothing)
console.log(settings.muted || true, settings.muted ?? true);  // true false

console.log("--- ?. ---");
const user = { profile: null, greet() { return "hi"; } };
console.log(user.profile?.name);       // undefined (no TypeError)
console.log(user.address?.city);       // undefined
console.log(user.greet?.(), user.bye?.()); // hi undefined -> optional call
console.log(user.profile?.name ?? "anonymous"); // anonymous -> common combo

try {
    user.profile.name;                 // without ?.
} catch (err) {
    console.log(err.name);             // TypeError
}


/* ============================================================
   4. RELIABLE TYPE CHECKS (cheat sheet)

   typeof works for: undefined, boolean, number, string, symbol,
   bigint, function.
   It FAILS for: null ("object"), arrays ("object"), NaN ("number").
   ============================================================ */

console.log("--- Type check cheat sheet ---");
const isNull = (v) => v === null;
const isNullish = (v) => v == null;          // null OR undefined
const isArray = (v) => Array.isArray(v);
const isRealNumber = (v) => typeof v === "number" && !Number.isNaN(v);
const isPlainObject = (v) => Object.prototype.toString.call(v) === "[object Object]";

console.log(isNull(null), isNullish(undefined), isArray([])); // true true true
console.log(isRealNumber(NaN), isRealNumber(5));               // false true
console.log(isPlainObject({}), isPlainObject([]), isPlainObject(null)); // true false false

console.log("--- typeof always returns a string ---");
console.log(typeof typeof 42); // string -> typeof "number"


/* ============================================================
   5. PREDICT THE OUTPUT — classic coercion puzzles

   Cover the comments, predict, then run. For each one, be able to
   name the rule (5_five.js / 6_six.js).
   ============================================================ */

console.log("--- Puzzles: + and - ---");
console.log("5" + 2);             // 52      + with a string -> concatenation
console.log("5" - 2);             // 3       - is numeric only
console.log("5" * "2");           // 10
console.log(true + 1);            // 2       true -> 1
console.log(true + "1");          // true1
console.log(null + 1);            // 1       null -> 0
console.log(undefined + 1);       // NaN     undefined -> NaN
console.log([] + []);             // ""      (empty line)
console.log([] + {});             // [object Object]
console.log([1, 2] + [3]);        // 1,23
console.log(+[], +{}, +[5]);      // 0 NaN 5
console.log(+"", +" ", +"\n");    // 0 0 0
console.log("b" + "a" + +"a" + "a"); // baNaNa  -> +"a" is NaN
console.log(1 + -"1" + "2");      // 02      -> (1 + -1) + "2"
console.log("3" - - "3");         // 6

console.log("--- Puzzles: equality ---");
console.log(null == undefined);   // true
console.log(null === undefined);  // false
console.log(null == 0);           // false   null == only undefined
console.log(null >= 0);           // true    relational: null -> 0
console.log(NaN == NaN);          // false
console.log([] == false);         // true    [] -> "" -> 0, false -> 0
console.log([] == ![]);           // true    (6_six.js, step by step)
console.log([0] == false);        // true    [0] -> "0" -> 0
console.log("" == 0);             // true
console.log("0" == false);        // true
console.log({} == "[object Object]"); // true
console.log([1, 2] == "1,2");     // true

console.log("--- Puzzles: truthiness ---");
console.log(!!"0", !!"", !![], !!{}); // true false true true
console.log(Boolean(new Boolean(false))); // true -> objects are truthy
console.log(!!NaN, !!-0, !!0n);   // false false false

console.log("--- Puzzles: misc ---");
console.log(typeof null, typeof NaN, typeof []); // object number object
console.log(0.1 + 0.2 === 0.3);   // false
console.log(Math.max(), Math.min()); // -Infinity Infinity  (no arguments)
console.log([10, 1, 2].sort());   // [ 1, 10, 2 ] -> default sort compares STRINGS
console.log([10, 1, 2].sort((x, y) => x - y)); // [ 1, 2, 10 ]
console.log(["1", "2", "3"].map(parseInt)); // [ 1, NaN, NaN ] (4_four.js)

/*
   WATCH OUT
   - Every "weird" result above follows a rule. In an interview, don't
     just give the output: say the rule ("+ with a string concatenates",
     "boolean converts to a number first", "null is only == undefined").
   - When asked "== or ===?", the senior answer is not "always ===":
     "=== by default; == null is fine to check null OR undefined;
     never use == with booleans, "", 0 or []."
*/
