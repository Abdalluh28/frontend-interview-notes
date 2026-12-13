// Run with: node 7_seven.js
// Chapter 5 — Grammar (part 2: precedence, ASI, TDZ, default params, try/finally)

/* ============================================================
   OPERATOR PRECEDENCE

   && is evaluated BEFORE ||, and || before ? :
   a || b && c       -> a || (b && c)
   a || b ? c : d    -> (a || b) ? c : d

   When in doubt, add parentheses. Readability beats cleverness.
   ============================================================ */

console.log("--- && before || ---");
console.log(true || false && false);   // true  -> true || (false && false)
console.log((true || false) && false); // false

console.log("--- ?? can't be mixed with || or && without parentheses ---");
try {
    eval("null || undefined ?? 'x'");
} catch (err) {
    console.log(err.name); // SyntaxError
}
console.log((null || undefined) ?? "x"); // x


/* ============================================================
   ASI (AUTOMATIC SEMICOLON INSERTION)

   When a line break leaves code that can't be parsed, JS inserts a
   semicolon. It only does this to FIX an error, not by default.
   ============================================================ */


console.log("--- return + line break ---");
/*
   return, break, continue, throw, yield: a line break RIGHT AFTER them
   always ends the statement. The value on the next line is ignored.
*/
function broken() {
    return
    42;
}
function fixed() {
    return (
        42
    );
}
console.log(broken(), fixed()); // undefined 42

console.log("--- When ASI does NOT save you ---");
/*
   A line starting with ( or [ continues the previous line.
   const x = 1
   [1, 2].forEach(...)   -> read as: const x = 1[1, 2].forEach(...)
   Rule: if you skip semicolons, put one BEFORE a line that starts
   with ( or [ or `.
*/
try {
    eval("const val = 1\n[1, 2].forEach((n) => n)");
} catch (err) {
    console.log(err.name); // TypeError -> 1[2] is undefined, undefined.forEach
}


/* ============================================================
   TDZ (TEMPORAL DEAD ZONE)

   let / const / class are hoisted, but NOT initialized.
   From the start of the scope until the declaration line, the variable
   is in the TDZ: any access throws a ReferenceError.
   ============================================================ */

console.log("--- TDZ ---");
try {
    tdzVar = 42;
    let tdzVar;
} catch (err) {
    console.log(err.name + ": " + err.message);
    // ReferenceError: Cannot access 'tdzVar' before initialization
}
/*
   WATCH OUT: the message is "Cannot access ... before initialization",
   NOT "is not defined". Different message, because the variable DOES
   exist — it's just not initialized yet.
*/

console.log("--- typeof does NOT protect you in the TDZ ---");
try {
    console.log(typeof inTdz);
    let inTdz;
} catch (err) {
    console.log(err.name); // ReferenceError
}
console.log(typeof reallyUndeclared); // undefined -> safe only when undeclared

console.log("--- TDZ in default parameters ---");
function tdzParams(a = b, b = 1) {
    return [a, b];
}
try {
    tdzParams();
} catch (err) {
    console.log(err.name); // ReferenceError -> b is in its TDZ when a is computed
}


/* ============================================================
   DEFAULT PARAMETERS

   A default is used ONLY when the argument is undefined
   (missing, or explicitly passed as undefined).
   null, 0, "" and false do NOT trigger the default.
   Defaults are evaluated left to right, so later ones can use earlier ones.
   ============================================================ */

console.log("--- Default parameters ---");
function foo(a = 42, b = a + 1) {
    return [a, b];
}
console.log(foo());                // [ 42, 43 ]
console.log(foo(undefined));       // [ 42, 43 ]
console.log(foo(1, undefined));    // [ 1, 2 ]
console.log(foo(null));            // [ null, 1 ] -> null + 1 = 0 + 1
console.log(foo(0));               // [ 0, 1 ]



/* ============================================================
   try ... finally

   finally ALWAYS runs: after try (or catch) finishes, but BEFORE the
   function actually returns or the error leaves the function.
   ============================================================ */

console.log("--- finally runs before the return completes ---");
function order() {
    try {
        return "from try";
    } finally {
        console.log("finally runs first");
    }
}
console.log(order());
// finally runs first
// from try

console.log("--- A return in finally OVERRIDES ---");
function override() {
    try {
        return 1;
    } finally {
        return 2;
    }
}
console.log(override()); // 2

function swallow() {
    try {
        throw new Error("lost");
    } finally {
        return "error swallowed";
    }
}
console.log(swallow()); // error swallowed
/*
   WATCH OUT: finally does NOT automatically override the result.
   Only a return (or throw) INSIDE finally does. A finally without
   return leaves the try's return value as it is (see order() above).
   Returning from finally is a bad idea: it silently hides errors.
*/

console.log("--- The return value is captured before finally runs ---");
function captured() {
    let x = 1;
    try {
        return x;   // value 1 is saved here
    } finally {
        x = 2;      // changing x now doesn't change the returned value
    }
}
console.log(captured()); // 1
