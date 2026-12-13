// Run with: node 1_one.js
// Chapter 1 — this Or That? (two common misconceptions)

/* ============================================================
   THE BIG IDEA

   `this` is NOT decided by where a function is written.
   It is decided by HOW the function is CALLED (the call-site).

   The word "this" confuses people because they read it too literally.
   There are two common wrong guesses about what it points to:
   1. the function itself
   2. the function's scope
   Both are wrong. This file shows why.
   ============================================================ */


/* ============================================================
   MISCONCEPTION 1: `this` = THE FUNCTION ITSELF

   We try to count how many times foo is called by doing this.count++,
   thinking `this` is foo.
   ============================================================ */

console.log("--- Misconception 1: this is NOT the function ---");
/*
   NOTE about Node vs browser:
   In a browser <script>, a top-level `var x` becomes a property of the
   global object (window.x). In Node, each file is a module, so top-level
   `var` stays local to the file and does NOT appear on globalThis.
   In these notes, when a demo needs a value ON the global object,
   we write globalThis.x = ... explicitly.
*/

function foo(num) {
    console.log("foo: " + num);
    this.count++; // we HOPE this is foo... it isn't
}
foo.count = 0;

for (var i = 0; i < 10; i++) {
    if (i > 5) {
        foo(i);
    }
}
// foo: 6
// foo: 7
// foo: 8
// foo: 9
console.log(foo.count);        // 0 -- WTF?
console.log(globalThis.count); // NaN -> the ++ happened on the global object

/*
   Why 0?
   - foo(i) is a plain, standalone call -> `this` is NOT foo.
   - In non-strict mode, a standalone call sets `this` to the GLOBAL object.
     So this.count++ works on a global `count`, not on foo.count.
     (global count was undefined -> undefined + 1 = NaN)
   - In strict mode, `this` would be undefined and this.count++ would throw
     a TypeError.
   - foo.count was never touched, so it stays 0.
*/


/* ============================================================
   FIX: TELL THE FUNCTION WHAT `this` SHOULD BE

   .call(thisArg, ...args) runs the function with `this` set explicitly.
   (call / apply / bind are explained fully in 2_two.js and 3_three.js)
   ============================================================ */

console.log("--- Fix: foo.call(foo, i) ---");
function foo2(num) {
    console.log("foo2: " + num);
    this.count++;
}
foo2.count = 0;

for (let i = 0; i < 10; i++) {
    if (i > 5) {
        foo2.call(foo2, i); // explicitly make `this` point to foo2
    }
}
console.log(foo2.count); // 4


/* ============================================================
   MISCONCEPTION 2: `this` = THE FUNCTION'S SCOPE

   `this` never points to a function's lexical scope.
   Scope is an internal engine thing — JS code can't reach it as an object.

   Below, foo3 tries to use `this` to reach bar AND to share its `a`
   with bar. Both ideas are wrong.
   ============================================================ */

console.log("--- Misconception 2: this is NOT the scope ---");
globalThis.a = "global a";

function foo3() {
    var a = 2;   // local to foo3's scope
    this.bar();  // works only by accident: `this` is the global object here
}
function bar() {
    console.log(this.a); // looks for a property `a` on the global object
}
globalThis.bar = bar; // in a browser, a top-level function is already global

foo3(); // "global a" -> NOT 2

/*
   bar can never see foo3's local `a` through `this`.
   Every time you try to mix lexical scope look-ups with `this`,
   remind yourself: THERE IS NO BRIDGE.
*/


/* ============================================================
   SUMMARY

   `this` binding has nothing to do with where a function is declared.
   It has everything to do with how the function is called.
   The next files cover the 4 rules that decide it.
   ============================================================ */
