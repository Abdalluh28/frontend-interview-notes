// Run with: node 1_one.js
// Chapter 1 — What is Scope?

/* ============================================================
   COMPILATION

   Is JavaScript compiled or interpreted?
   It's usually called "interpreted", but modern engines (V8, SpiderMonkey...)
   actually COMPILE the code — just a few microseconds before running it
   (Just-In-Time / JIT compilation), not in a separate build step like C or Java.

   Compilation in traditional languages has three steps:

   1. Tokenizing / Lexing
      Breaking the source code into tokens (lexical units).
      var a = 5;   ->   var | a | = | 5 | ;

      - Tokenizing is stateless: it just chops the code into pieces.
      - Lexing is stateful: it knows the context of each token
        (e.g. is `a` a separate token or part of another word?).

   2. Parsing
      Turning the tokens into a tree called the AST (Abstract Syntax Tree).
      var a = 5;  becomes roughly:

        VariableDeclaration
          └─ VariableDeclarator
               ├─ Identifier (a)
               └─ NumericLiteral (5)

   3. Code-Generation
      Turning the AST into executable code (machine code / bytecode).

   The JS engine does much more than those three steps (optimizations,
   de-optimizations, ...). Because compilation happens right before execution,
   the engine has very little time to optimize, so it uses tricks like
   lazy compilation and hot-path re-compilation.
   ============================================================ */


/* ============================================================
   ENGINE AND HIS FRIENDS

   Three characters work together:
   - Engine   : runs the program from start to finish.
   - Compiler : does the parsing and code-generation.
   - Scope    : keeps the list of declared identifiers (variables)
                and the rules for how they can be accessed.

   var a = 2;  -> the Engine sees TWO separate operations:

   1. (Compiler, at compile time) `var a`
      Compiler asks Scope: "is `a` already declared in this scope?"
        - yes -> ignore the declaration
        - no  -> ask Scope to declare a new variable `a`

   2. (Engine, at run time) `a = 2`
      Engine asks Scope: "is there a variable `a` in the current scope?"
        - yes -> use it and assign 2
        - no  -> look in the OUTER (enclosing) scope, then its outer, ...
                 up to the global scope
        - still not found -> error (see below)
   ============================================================ */


/* ============================================================
   LHS AND RHS LOOK-UPS

   - LHS (Left-Hand Side): find the variable as a TARGET to assign to.
       a = 2;              // we don't care what `a` holds, we just assign to it

   - RHS (Right-Hand Side): RETRIEVE the variable's value ("source").
       console.log(a);     // we need the value of `a`

   "Left/right" really means "target of an assignment" vs "source of a value",
   not literally which side of the = sign.

   Example — count the look-ups:
       function foo(a) {        // LHS: a = 2 (implicit parameter assignment)
           var b = a;           // LHS: b   | RHS: a
           return a + b;        // RHS: a   | RHS: b
       }
       var c = foo(2);          // LHS: c   | RHS: foo
   Total: 3 LHS, 4 RHS.
   ============================================================ */

console.log("--- LHS / RHS ---");
function foo(a) {
    var b = a;
    return a + b;
}
var c = foo(2);
console.log(c); // 4


/* ============================================================
   NESTED SCOPE

   If a variable isn't found in the current scope, the Engine goes to the
   outer scope, and keeps going until it reaches the global scope.
   Think of it as a building: you start on your floor and go up one floor
   at a time until you reach the top (global).
   ============================================================ */

console.log("--- Nested scope ---");
function outer(a) {
    console.log(a + b); // `b` is not in outer's scope -> found in global
}
var b = 2;
outer(2); // 4


/* ============================================================
   ERRORS

   ReferenceError -> Scope resolution FAILED (variable not found).
   TypeError      -> Scope resolution SUCCEEDED, but you tried to do something
                     impossible with the value (e.g. call a non-function).

   1. RHS look-up fails anywhere in the nested scopes -> ReferenceError.

   2. LHS look-up fails:
      - non-strict mode: the global scope silently CREATES a new global variable
                         (an accidental "leaked" global!).
      - strict mode    : ReferenceError.
   ============================================================ */

console.log("--- ReferenceError (RHS fails) ---");
try {
    (function () {
        console.log(notDeclaredAnywhere);
    })();
} catch (err) {
    console.log(err.name + ": " + err.message);
}

console.log("--- LHS fails in NON-strict mode -> leaked global ---");
(function () {
    leakedGlobal = 10; // no var/let/const -> creates a global variable!
})();
console.log(typeof leakedGlobal, leakedGlobal); // number 10

console.log("--- LHS fails in strict mode -> ReferenceError ---");
try {
    (function () {
        "use strict";
        strictTarget = 10; // LHS look-up fails -> ReferenceError
    })();
} catch (err) {
    console.log(err.name + ": " + err.message);
}

console.log("--- TypeError ---");
try {
    let x = 42;
    x(); // x is found, but a number can't be called
} catch (err) {
    console.log(err.name + ": " + err.message);
}
try {
    let obj = null;
    console.log(obj.name); // obj is found, but null has no properties
} catch (err) {
    console.log(err.name + ": " + err.message);
}