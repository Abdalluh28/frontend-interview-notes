// Run with: node 6_six.js
// Chapter 5 — Scope Closure

/* ============================================================
   CLOSURE

   Definition: a closure is when a function REMEMBERS and can ACCESS its
   lexical scope even when it is executed OUTSIDE that scope.

   Closures aren't something you "turn on" — they happen naturally whenever
   you write a function inside another scope and use it somewhere else.
   ============================================================ */

console.log("--- Basic closure ---");
function foo() {
    var a = 2;
    function bar() {
        console.log(a);
    }
    return bar;
}
var baz = foo();
baz(); // 2

/*
   - foo() runs and returns the bar function; baz now points to it.
   - Normally, after foo finishes, its scope would be garbage collected.
   - But bar still references foo's scope, so the scope stays alive.
     That reference IS the closure.
   - When baz() runs (outside foo!), bar can still read `a` -> 2.
*/


/* ============================================================
   ANY WAY OF MOVING THE FUNCTION OUT WORKS

   Return it, pass it as an argument, or assign it to an outer variable —
   the function always keeps a reference to the scope where it was DECLARED.
   ============================================================ */

console.log("--- Passing the function as an argument ---");
function foo2() {
    var a = 2;
    function inner() {
        console.log(a);
    }
    callIt(inner);
}
function callIt(fn) {
    fn(); // inner runs here, far from foo2's scope — still sees `a`
}
foo2(); // 2

console.log("--- Assigning it to an outer variable ---");
var fn;
function foo3() {
    var a = 3;
    function inner() {
        console.log(a);
    }
    fn = inner;
}
function baz3() {
    fn();
}
foo3();
baz3(); // 3


/* ============================================================
   YOU'VE ALREADY BEEN USING CLOSURES

   Every callback (timers, event handlers, fetch().then(..), etc.)
   that uses a variable from its surrounding scope is a closure.
   ============================================================ */

function wait(message) {
    setTimeout(function timer() {
        console.log("(async) " + message); // timer closes over `message`
    }, 50);
}
wait("Hello, closure!"); // printed after the synchronous code below


/* ============================================================
   CLOSURES KEEP STATE (each call = a new scope)
   ============================================================ */

console.log("--- Independent counters ---");
function makeCounter() {
    var count = 0;
    return function increment() {
        count++;
        return count;
    };
}
var c1 = makeCounter();
var c2 = makeCounter();
console.log(c1(), c1(), c1()); // 1 2 3
console.log(c2());             // 1  -> c2 has its own `count`


/* ============================================================
   LOOPS + CLOSURE

   for (var i = 1; i <= 5; i++) {
       setTimeout(function timer() {
           console.log(i);
       }, i * 1000);
   }

   Expected: 1, 2, 3, 4, 5 (one per second).
   Actual  : 6 printed FIVE times (the loop runs for i = 1..5, then stops at 6).

   Why? All 5 timer callbacks close over the SAME `i` (var is function/global
   scoped — there's only one `i`). The callbacks run after the loop has
   finished, when i is already 6.

   We need a NEW scope per iteration, holding its own copy of i.
   The demos below use an array of functions (instead of setTimeout)
   so the result appears instantly — the idea is the same.
   ============================================================ */

function runAll(fns) {
    return fns.map(function (f) { return f(); }).join(" ");
}

console.log("--- Problem: one shared i ---");
var fns = [];
for (var i = 1; i <= 5; i++) {
    fns.push(function timer() { return i; });
}
console.log(runAll(fns)); // 6 6 6 6 6

console.log("--- Attempt: IIFE with an EMPTY scope (still broken) ---");
fns = [];
for (var i = 1; i <= 5; i++) {
    (function () {
        fns.push(function timer() { return i; });
    })();
}
console.log(runAll(fns)); // 6 6 6 6 6 -> a new scope, but it has no variable of its own

console.log("--- Fix 1: IIFE that copies i into j ---");
fns = [];
for (var i = 1; i <= 5; i++) {
    (function (j) {
        fns.push(function timer() { return j; });
    })(i);
}
console.log(runAll(fns)); // 1 2 3 4 5

console.log("--- Fix 2: let inside the loop body ---");
fns = [];
for (var i = 1; i <= 5; i++) {
    let j = i; // a block-scoped j for each iteration
    fns.push(function timer() { return j; });
}
console.log(runAll(fns)); // 1 2 3 4 5

console.log("--- Fix 3 (best): let in the for header ---");
fns = [];
for (let i = 1; i <= 5; i++) { // let creates a NEW i for every iteration
    fns.push(function timer() { return i; });
}
console.log(runAll(fns)); // 1 2 3 4 5

/* The real setTimeout version with let (prints 1..5, 100ms apart): */
for (let t = 1; t <= 5; t++) {
    setTimeout(function timer() {
        console.log("(async setTimeout + let) " + t);
    }, 100 + t * 100);
}
