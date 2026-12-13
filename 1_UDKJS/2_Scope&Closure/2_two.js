// Run with: node 2_two.js
// Chapter 2 — Lexical Scope

/* ============================================================
   LEXICAL SCOPE

   Lexical scope = scope defined at LEXING time (write time).
   It is decided by WHERE you write your functions and blocks in the code,
   not by where/how they are called. That makes code predictable.

   Picture scopes as bubbles inside each other:
     Bubble 1 (global): foo
     Bubble 2 (foo)   : a, b, bar
     Bubble 3 (bar)   : c
   A bubble is completely inside its parent — never partly in two parents.
   ============================================================ */

console.log("--- Lexical scope ---");
function foo(a) {
    var b = a * 2;
    function bar(c) {
        console.log(a, b, c);
    }
    bar(b * 3);
}
foo(2); // 2 4 12


/* ============================================================
   SHADOWING

   Scope look-up STOPS at the first match. If the same name exists at several
   levels, the inner one "shadows" (hides) the outer one.

   A shadowed GLOBAL var can still be reached through the global object:
   window.a in browsers, globalThis.a everywhere (Node + browsers).
   This only works for globals created with `var` / function declarations
   (not let/const) — and NOT for shadowed non-global variables.
   ============================================================ */

console.log("--- Shadowing ---");
globalThis.shadowed = "global value";
function shadowDemo() {
    var shadowed = "local value";
    console.log(shadowed);            // local value  (inner shadows outer)
    console.log(globalThis.shadowed); // global value (reached via global object)
}
shadowDemo();


/* ============================================================
   CHEATING LEXICAL SCOPE

   Two mechanisms can modify lexical scope at RUN time: eval and with.
   Both are bad practice: they hurt performance and make code confusing.
   ============================================================ */


/* ------------------------------------------------------------
   eval(str)
   Takes a string and runs it as if that code had been written right there.
   So it can ADD declarations to the current scope at run time.
   ------------------------------------------------------------ */

console.log("--- eval cheating ---");
function evalDemo(str, a) {
    eval(str); // cheating!
    console.log(a, b2);
}
var b2 = 2;
evalDemo("var b2 = 3;", 1); // 1 3  -> eval created a local b2 that shadows the global b2

/* In strict mode, eval gets its OWN scope, so its declarations
   do NOT leak into the enclosing scope. */
console.log("--- eval in strict mode ---");
function strictEvalDemo(str) {
    "use strict";
    eval(str);
    console.log(a); // ReferenceError: a is not defined
}
try {
    strictEvalDemo("var a = 2");
} catch (err) {
    console.log(err.name + ": " + err.message);
}

/* Related string-to-code tools (same idea, also avoid them):
   - setTimeout("code string", ...) / setInterval("code string", ...)
   - new Function("a", "b", "return a + b;")

   new Function(..) is a bit safer than eval: the created function runs in the
   GLOBAL scope, so it can't see or change your local variables. */
console.log("--- new Function ---");
function newFunctionDemo() {
    var secret = "local";
    var myFunc = new Function("a", "b", "return a + b + ' / ' + typeof secret;");
    console.log(myFunc(2, 3)); // "5 / undefined" -> can't see the local `secret`
}
newFunctionDemo();


/* ------------------------------------------------------------
   with (obj) { ... }
   Creates a brand-new lexical scope from an object: the object's properties
   become identifiers inside the block. Shorthand for repeating `obj.`.
   ------------------------------------------------------------ */

console.log("--- with ---");
var obj = { a: 1, b: 2 };
with (obj) {
    a = 3;
    b = 4;
    console.log(a, b); // 3 4
}
console.log(obj); // { a: 3, b: 4 }

/* But what if the object DOESN'T have the property? */
console.log("--- with leaks a global ---");
function withDemo(o) {
    with (o) {
        leaky = 2;
    }
}
var o1 = { leaky: 3 };
var o2 = { b: 3 };
withDemo(o1);
console.log(o1.leaky); // 2
withDemo(o2);
console.log(o2.leaky); // undefined
console.log(leaky);    // 2 -- Oops, leaked global variable!

/* Why?
   - withDemo(o1): o1 has `leaky`, so the assignment goes to o1.leaky.
   - withDemo(o2): o2 has no `leaky`, so normal LHS look-up continues to the
     outer scopes; not found anywhere -> (non-strict) a global is created.

   `with` is deprecated and completely disallowed in strict mode
   (it's a SyntaxError there). */


/* ============================================================
   PERFORMANCE

   The engine optimizes during lexing: it figures out where every variable
   is declared so look-ups are fast at run time.

   If it sees eval or with, it must assume all of that may be wrong
   (it can't know what string you'll pass to eval or what object to with),
   so it often skips those optimizations — the whole code gets slower,
   not just the eval/with line.
   ============================================================ */
