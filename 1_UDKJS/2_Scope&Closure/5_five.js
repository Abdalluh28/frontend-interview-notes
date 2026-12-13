// Run with: node 5_five.js
// Chapter 4 — Hoisting

/* ============================================================
   HOISTING

   All declarations (variables and functions) are processed FIRST, during
   compilation, before any code runs. It looks as if they were "moved"
   (hoisted) to the top of their scope.

   var a = 2;  is really two statements:
     var a;    -> compile phase (hoisted)
     a = 2;    -> execution phase (stays in place)

   Only DECLARATIONS are hoisted — never assignments or other logic.
   And hoisting is PER SCOPE: a var inside a function is hoisted to the top
   of that function, not of the whole program.
   ============================================================ */

console.log("--- Assignment before declaration ---");
(function demo1() {
    a = 2;
    var a;
    console.log(a); // 2
    // the engine sees:  var a;  a = 2;  console.log(a);
})();

console.log("--- Use before declaration ---");
(function demo2() {
    console.log(a); // undefined (not ReferenceError!)
    var a = 2;
    // the engine sees:  var a;  console.log(a);  a = 2;
})();


/* ============================================================
   FUNCTION DECLARATIONS vs FUNCTION EXPRESSIONS

   - Function DECLARATIONS are hoisted completely (name + body).
   - Function EXPRESSIONS are NOT: only the `var` they're assigned to is
     hoisted (as undefined).
   ============================================================ */

console.log("--- Declaration is hoisted ---");
(function demo3() {
    foo(); // works
    function foo() {
        console.log("foo");
    }
})();

console.log("--- Expression is not hoisted ---");
(function demo4() {
    try {
        foo(); // TypeError: foo is not a function
    } catch (e) {
        console.log(e.name + ": " + e.message);
    }
    try {
        bar(); // ReferenceError: bar is not defined
    } catch (e) {
        console.log(e.name + ": " + e.message);
    }
    var foo = function bar() {
        console.log("foo");
    };
    /*
    Why TypeError for foo? `var foo` IS hoisted, so foo exists — but its value
    is undefined, and calling undefined is an illegal operation -> TypeError.

    Why ReferenceError for bar? A named function expression's name is only
    available INSIDE that function, not in the enclosing scope.
    */
})();


/* ============================================================
   FUNCTIONS FIRST

   When both a function and a variable have the same name,
   functions are hoisted first. A later duplicate `var` declaration is ignored
   (but a later ASSIGNMENT still overwrites it when that line runs).
   ============================================================ */

console.log("--- Functions first ---");
(function demo5() {
    foo(); // 1
    var foo; // duplicate declaration -> ignored
    function foo() {
        console.log(1);
    }
    foo = function () {
        console.log(2);
    };
    foo(); // 2 -> the assignment ran
})();

console.log("--- Later function declarations override earlier ones ---");
(function demo6() {
    foo(); // 3
    function foo() { console.log(1); }
    function foo() { console.log(3); }
})();


/* ============================================================
   FUNCTIONS INSIDE BLOCKS (if/else)

   The book's example:
       foo(); // "b"  (according to the old book)
       var a = true;
       if (a) { function foo() { console.log("a"); } }
       else   { function foo() { console.log("b"); } }

   The book itself warns this behavior is not reliable. In modern engines
   (ES6+), a function declared in a block is only hoisted as `var foo`
   (undefined) to the outer scope, and gets its value when the block runs.
   So calling it BEFORE the if gives a TypeError, not "b".

   Lesson: avoid declaring functions inside blocks.
   ============================================================ */

console.log("--- Functions in blocks (modern behavior) ---");
(function demo7() {
    try {
        foo();
    } catch (e) {
        console.log(e.name + ": " + e.message); // TypeError: foo is not a function
    }
    var a = true;
    if (a) {
        function foo() { console.log("a"); }
    } else {
        function foo() { console.log("b"); }
    }
    foo(); // "a" -> now the if block has run
})();


/* ============================================================
   HOISTING WITH let AND const

   let and const ARE hoisted to the top of their BLOCK, but they are NOT
   initialized (not even with undefined).

   Temporal Dead Zone (TDZ): from the start of the block until the declaration
   line runs. Accessing the variable in the TDZ -> ReferenceError.

   Also: `typeof` is normally safe for undeclared variables,
   but NOT for a let/const in its TDZ.
   ============================================================ */

console.log("--- var vs let vs const ---");
(function demo8() {
    console.log(a); // undefined
    var a = 2;

    try {
        console.log(b);
    } catch (e) {
        console.log(e.name + ": " + e.message); // Cannot access 'b' before initialization
    }
    let b = 2;

    try {
        console.log(c);
    } catch (e) {
        console.log(e.name + ": " + e.message); // Cannot access 'c' before initialization
    }
    const c = 2;
})();

console.log("--- typeof in the TDZ ---");
(function demo9() {
    console.log(typeof neverDeclared); // "undefined" -> safe
    try {
        console.log(typeof inTDZ); // ReferenceError!
    } catch (e) {
        console.log(e.name + ": " + e.message);
    }
    let inTDZ = 1;
})();

console.log("--- TDZ is about TIME, not position ---");
(function demo10() {
    function readLater() {
        return later; // written above the declaration...
    }
    let later = "ok";
    console.log(readLater()); // "ok" -> ...but CALLED after it ran, so it's fine
})();