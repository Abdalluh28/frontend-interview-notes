// Run with: node 3_three.js
// Chapter 3 — Function vs. Block Scope (part 1: functions)

/* ============================================================
   SCOPE FROM FUNCTIONS

   Each function creates its own scope bubble. Everything declared inside it
   (variables, inner functions, parameters) belongs to that bubble and can't
   be reached from outside.

   function foo() {
       var a;
       function bar() {
           var b;
       }
   }

   3 scopes here:
   1. global scope : foo
   2. foo's scope  : a, bar
   3. bar's scope  : b
   ============================================================ */

console.log("--- Scope from functions ---");
function foo() {
    var a = 1;
    function bar() {
        var b = 2;
    }
}
try {
    bar(); // bar lives inside foo's scope only
} catch (err) {
    console.log(err.name + ": " + err.message); // ReferenceError: bar is not defined
}
try {
    console.log(a);
} catch (err) {
    console.log(err.name + ": " + err.message); // ReferenceError: a is not defined
}


/* ============================================================
   HIDING IN PLAIN SCOPE

   Wrapping code in a function "hides" its variables.
   This follows the "Principle of Least Privilege": expose only what is
   necessary, keep everything else private.
   ============================================================ */

console.log("--- Without hiding: count is global ---");
var count = 0;
function increment() {
    count++;
}
increment();
console.log(count); // 1  -> anyone can read or break `count`

console.log("--- With hiding: privateCount lives inside createCounter ---");
function createCounter() {
    var privateCount = 0; // scoped to createCounter only
    function inc() {
        privateCount++;
        console.log(privateCount);
    }
    return inc;
}
var counter = createCounter();
counter(); // 1
counter(); // 2
console.log(typeof privateCount); // "undefined" -> hidden from the outside


/* ------------------------------------------------------------
   Collision avoidance
   Hiding also prevents two pieces of code from accidentally using the same name.
   ------------------------------------------------------------ */

console.log("--- Collision ---");
function collisionDemo() {
    function bar(a) {
        i = 3; // BUG: no `var` -> changes the `i` of the for-loop below!
        console.log(a + i);
    }
    for (var i = 0; i < 10; i++) {
        bar(i * 2); // without the guard below, i is reset to 3 forever -> infinite loop
        if (i === 3) break; // guard added only so this demo stops
    }
}
collisionDemo(); // 3   (then i stays 3 -> would loop forever without the guard)
// Fix: write `var i = 3;` inside bar so it gets its own `i`.

/* Other ways libraries avoid collisions:
   - Global "namespace" object:  var MyLib = { doThis() {}, doThat() {} };
   - Modules (import / export) -> see 7_seven.js */


/* ============================================================
   FUNCTIONS AS SCOPES

   Rule: if `function` is the FIRST word of the statement, it's a
   function DECLARATION. Otherwise it's a function EXPRESSION.

   - Declaration: its name is added to the ENCLOSING scope.
   - Expression : its name (if any) is only visible INSIDE the function itself.
   ============================================================ */

console.log("--- Declaration vs expression ---");
function declared() {
    var a = 3;
    console.log(a);
} // declaration -> `declared` is in the global scope
declared(); // 3

(function expressed() {
    var a = 4;
    console.log(a);
})(); // expression -> `expressed` is NOT added to the global scope
console.log(typeof expressed); // "undefined"


/* ============================================================
   ANONYMOUS VS. NAMED

   setTimeout(function () { ... }, 1000);
   -> "anonymous function expression" (no name).
   Function EXPRESSIONS can be anonymous; function DECLARATIONS must have a name.

   Anonymous functions are quick to write but have 3 drawbacks:
   1. No name in stack traces -> harder debugging.
   2. Can't refer to itself (recursion, removing an event listener...)
      except via `arguments.callee`, which is deprecated.
   3. A name documents what the function does -> more readable code.

   Best practice: always name your function expressions. It costs nothing.
   setTimeout(function timeoutHandler() { ... }, 1000);
   -> "named function expression" (here passed inline as an argument).
   ============================================================ */

console.log("--- Named function expression can call itself ---");
var factorial = function fact(n) {
    return n <= 1 ? 1 : n * fact(n - 1); // uses its own name for recursion
};
console.log(factorial(5)); // 120
console.log(typeof fact);  // "undefined" -> the name is only visible inside

setTimeout(function timeoutHandler() { // <-- Look, I have a name!
    console.log("--- (async) I waited 100ms! ---");
}, 100);


/* ============================================================
   IMMEDIATELY INVOKED FUNCTION EXPRESSIONS (IIFE)

   Wrap a function in ( ) to make it an expression, then call it with ( ).

   (function () { ... })();   and   (function () { ... }());
   are exactly the same — pick one style.
   ============================================================ */

console.log("--- IIFE ---");
var x = 2;
(function IIFE() {
    var x = 3;
    console.log(x); // 3
})();
console.log(x); // 2 -> outer x untouched

/* IIFE with arguments: pass outer values in. */
(function IIFE(outerX) {
    var x = 3;
    console.log(x);      // 3
    console.log(outerX); // 2 -> the outer x, passed in as an argument
})(x);
// Common real-world use: (function (global) { ... })(window);

/* "Inverted" IIFE (used by the UMD pattern):
   the function to run is passed IN as an argument,
   and the IIFE decides when to call it. */
var y = 2;
(function IIFE(def) {
    def(globalThis);
})(function def(global) {
    var y = 3;
    console.log(y); // 3
});
