// Run with: node 9_nine.js
// Interview questions — Scope & Closure (from mock interview practice, Nov 2026)

/* ============================================================
   HOW TO USE THIS FILE

   Each section = one interview question.
   Read the question, try to answer out loud BEFORE reading the
   explanation, then run the file to check the output.

   The explanations point back to the chapter files in this folder
   when you need more depth.
   ============================================================ */


/* ============================================================
   Q1. HOISTING: var vs let

   What does this print, and why? Is `let` hoisted?

       console.log(a);
       console.log(b);
       var a = 1;
       let b = 2;

   EXPLANATION
   - Before running the code, the engine sets up the scope and registers
     every declaration in it (hoisting).
   - `var a` is registered AND initialized to undefined -> reading it
     early is fine, you get undefined.
   - `let b` is ALSO hoisted (registered at the top of its scope), but it
     stays UNINITIALIZED until its line runs. The time between the start
     of the scope and that line is the TDZ (Temporal Dead Zone).
     Any access inside the TDZ throws a ReferenceError.
   - The error stops the program: the lines after it never run.
   - So: yes, `let` is hoisted. What it doesn't get is early initialization.
   - Strict mode changes nothing here.

   WATCH OUT
   - Hoisting goes to the top of the ENCLOSING SCOPE (function or block),
     not "the top of the file".
   - Say the word "TDZ" — interviewers wait for it.
   (more: 5_five.js)
   ============================================================ */

console.log("--- Q1 ---");
try {
    console.log(a1); // undefined
    console.log(b1); // throws
    var a1 = 1;
    let b1 = 2;
} catch (err) {
    console.log(err.name + ": " + err.message);
}


/* ============================================================
   Q2. SHADOWING + TDZ IN A BLOCK

   What happens here?

       let x = 1;
       {
           console.log(x);
           let x = 2;
       }

   EXPLANATION
   - It throws a ReferenceError.
   - The inner `let x` is hoisted to the top of its BLOCK, so from the
     block's first line, the name `x` means the INNER x. It SHADOWS
     (hides) the outer x.
   - The inner x is still in its TDZ when console.log runs -> error.
   - Scope look-up stops at the first scope that has the name. It never
     "falls back" to the outer x just because the inner one isn't ready.
   - Delete `let x = 2` and it prints 1: the look-up goes outward normally.

   WATCH OUT
   - Wrong reason: "let only sees block scope, not the outer scope".
     let variables CAN see outer scopes. The issue is shadowing + TDZ.
   (more: 4_four.js)
   ============================================================ */

console.log("--- Q2 ---");
let x2 = 1;
try {
    {
        console.log(x2);
        let x2 = 2;
    }
} catch (err) {
    console.log(err.name + ": " + err.message);
}

{
    console.log(x2); // 1 -> no inner x2 here, so the outer one is found
}


/* ============================================================
   Q3. CLOSURES IN A LOOP

   What does this print? Give two ways to make it print 0 1 2.

       for (var i = 0; i < 3; i++) {
           setTimeout(() => console.log(i), 0);
       }

   EXPLANATION
   - It prints 3 3 3.
   - `var` is function-scoped -> the whole loop has ONE `i`.
   - Each callback closes over that same variable. A closure captures the
     VARIABLE, not its value at that moment.
   - The callbacks only run after the synchronous loop has finished
     (they wait in the task queue), and by then i is 3.

   Think of a variable as a BOX with a name on it (a "binding").
   A closure holds the box, not a photo of what's inside.
   - var -> one box for the whole loop -> all callbacks share it.
   - let in the for header -> a NEW box per iteration, holding that
     iteration's value -> each callback has its own box.

   Fixes:
   1. use `let i` in the loop header
   2. an IIFE that takes i as a parameter: each call creates a new scope
      with its own variable (j)

   WATCH OUT
   - Mention WHY the logs happen after the loop (event loop / task queue).
   - The name is IIFE: Immediately Invoked Function Expression.
   (more: 6_six.js)
   ============================================================ */

console.log("--- Q3 (all three print after the synchronous code) ---");
for (var i3 = 0; i3 < 3; i3++) {
    setTimeout(() => console.log("Q3 var:", i3), 0); // 3 3 3
}

for (let i = 0; i < 3; i++) {
    setTimeout(() => console.log("Q3 let:", i), 0); // 0 1 2
}

for (var k3 = 0; k3 < 3; k3++) {
    (function (j) {
        setTimeout(() => console.log("Q3 IIFE:", j), 0); // 0 1 2
    })(k3);
}


/* ============================================================
   Q4. IMPLEMENT once(fn)

   once(fn) returns a function that calls fn only the FIRST time.
   Later calls return the first result without calling fn again.

   EXPLANATION
   - The returned function is a closure over `called` and `result`.
     They live in once()'s scope, which stays alive because the inner
     function still uses it. That's also what keeps them private.
   - Each call to once() creates a NEW scope -> two wrapped functions
     never share state.

   The 3 bugs to avoid:
   1. Not passing the arguments through -> use ...args.
   2. Forgetting to return the result on every call.
   3. Checking the result to decide "was it called?" (if (!result) or
      result === undefined). If fn returns 0, false or undefined, it will
      be called again. Use a SEPARATE boolean flag.

   Bonus: fn.apply(this, args) keeps the caller's `this`, so it also works
   when the wrapped function is used as an object method.
   ============================================================ */

function once(fn) {
    let called = false;
    let result;
    return function (...args) {
        if (!called) {
            called = true;
            result = fn.apply(this, args);
        }
        return result;
    };
}

console.log("--- Q4 ---");
const init = once((n) => {
    console.log("init");
    return n * 2;
});
console.log(init(5)); // init, 10
console.log(init(9)); // 10 (no log)

const setup = once(() => console.log("setup")); // returns undefined
setup(); // setup
setup(); // nothing -> the flag works even though the result is undefined


/* ============================================================
   Q5. IMPLEMENT memoize(fn) — one argument

   Cache results per argument. Which data structure, and why?

   EXPLANATION
   - Again a closure: the returned function keeps a private `cache`
     that survives between calls.
   - Use a Map, not a plain object:
     1. An object turns every key into a string, so 4 and "4" would be
        the SAME key. A Map keeps the key's type.
     2. A plain object inherits keys like toString, which can give a
        false cache hit. A Map has no inherited keys.
   - Check with cache.has(arg), not with the stored value, so results
     like 0 or undefined are still cached (same lesson as once()).
   - Map look-up and insert are O(1) on average.
   - Trade-off: the cache grows forever. In real apps, limit its size
     (an LRU cache) or use a WeakMap when keys are objects so entries can
     be garbage collected.

   WATCH OUT
   - fn is the "expensive computation", not a "hash function".
     The Map does the hashing of keys internally.
   - Always say WHY you picked the data structure, not just which one.
   ============================================================ */

function memoize(fn) {
    const cache = new Map();
    return function (arg) {
        if (!cache.has(arg)) {
            cache.set(arg, fn.call(this, arg));
        }
        return cache.get(arg);
    };
}

console.log("--- Q5 ---");
const square = memoize((n) => {
    console.log("computing", n);
    return n * n;
});
console.log(square(4)); // computing 4, 16
console.log(square(4)); // 16 (no log)
console.log(square(5)); // computing 5, 25

const plainCache = {};
plainCache[4] = "number four";
plainCache["4"] = "string four"; // overwrites! same key "4"
console.log(Object.keys(plainCache)); // [ '4' ]

const mapCache = new Map();
mapCache.set(4, "number four");
mapCache.set("4", "string four");
console.log(mapCache.size); // 2 -> different keys


/* ============================================================
   Q6. memoize WITH MULTIPLE ARGUMENTS

   How do you build the cache key? What's wrong with JSON.stringify(args)?

   EXPLANATION — problems with JSON.stringify as a key:
   1. Different inputs -> SAME key (wrong cached result!)
      undefined, null, NaN and functions inside an array all become null.
   2. Equal inputs -> DIFFERENT keys (cache misses)
      { a: 1, b: 2 } and { b: 2, a: 1 } give different strings.
   3. It THROWS on circular references.
   4. It costs a full serialization on EVERY call, even on a cache hit.
   5. It ignores object identity: two different objects with the same
      content share a key.

   Better: a tree of nested Maps, one level per argument.
   - The first argument leads to a Map, the second argument leads to a
     Map inside it, and so on.
   - The result is stored at the last Map under a private Symbol key,
     so it can never clash with a real argument.
   - Map keys keep types (1 vs "1"), treat NaN as equal to NaN, and use
     reference identity for objects.

   If you KNOW the arguments are always simple primitives, a joined key
   can be enough — but say that assumption out loud.

   WATCH OUT
   - "I don't know" scores zero. Think out loud: "I suspect
     JSON.stringify doesn't keep every type..." earns partial credit.
   ============================================================ */

console.log("--- Q6: JSON.stringify collisions ---");
console.log(JSON.stringify([undefined])); // [null]
console.log(JSON.stringify([null]));      // [null]  -> same as undefined!
console.log(JSON.stringify([NaN]));       // [null]  -> same again
console.log(JSON.stringify([{ a: 1, b: 2 }])); // [{"a":1,"b":2}]
console.log(JSON.stringify([{ b: 2, a: 1 }])); // [{"b":2,"a":1}] -> equal objects, different keys

const loop = { name: "x" };
loop.self = loop;
try {
    JSON.stringify([loop]);
} catch (err) {
    console.log(err.name); // TypeError (circular structure)
}

const RESULT = Symbol("result");

function memoizeMany(fn) {
    const root = new Map();
    return function (...args) {
        let node = root;
        for (const arg of args) {
            if (!node.has(arg)) node.set(arg, new Map());
            node = node.get(arg);
        }
        if (!node.has(RESULT)) {
            node.set(RESULT, fn.apply(this, args));
        }
        return node.get(RESULT);
    };
}

console.log("--- Q6: nested Map memoize ---");
let calls = 0;
const add = memoizeMany((p, q) => {
    calls++;
    return p + q;
});
add(1, 2);
add(1, 2);   // cached
add(1, "2"); // different key -> computed ("12")
console.log(calls); // 2


/* ============================================================
   Q7. FUNCTION DECLARATION vs FUNCTION EXPRESSION

       console.log(typeof foo);
       console.log(typeof bar);
       function foo() {}
       var bar = function () {};

   EXPLANATION
   - Prints "function" then "undefined".
   - Declaration: the name AND the body are hoisted to the top of the
     enclosing scope -> usable before its line.
   - Expression assigned to var: only `var bar` is hoisted (as undefined).
     The function is assigned when that line runs.
   - Calling bar() before its line -> TypeError ("bar is not a function"),
     NOT ReferenceError: bar exists, it's just undefined.
   - With let/const instead of var -> ReferenceError (TDZ).
   - Named function expression: var bar = function baz() {}
     -> `baz` is visible ONLY inside the function itself (useful for
        recursion and clearer stack traces).

   WATCH OUT
   - Again: "top of the enclosing scope", not "top of the file".
   (more: 5_five.js)
   ============================================================ */

console.log("--- Q7 ---");
console.log(typeof foo7); // function
console.log(typeof bar7); // undefined
try {
    bar7();
} catch (err) {
    console.log(err.name + ": " + err.message); // TypeError
}
function foo7() {}
var bar7 = function baz7() {
    console.log("inside:", typeof baz7); // function
};
bar7();
console.log("outside:", typeof baz7); // undefined


/* ============================================================
   Q8. FUNCTIONS ARE HOISTED FIRST

       foo();
       var foo;
       function foo() { console.log(1); }
       foo = function () { console.log(2); };
       foo();

   EXPLANATION
   - Prints 1, then 2.
   - Function declarations are hoisted BEFORE variables.
   - `var foo` is a duplicate declaration of a name that already exists,
     so it's IGNORED. It does not reset foo to undefined.
     (With `var foo = 5`, only the declaration is ignored — the "= 5"
     part still runs later as a normal assignment.)
   - At run time, `foo = function...` is a normal assignment that replaces
     the value -> the second call prints 2.
   - Two function declarations with the same name: the LATER one wins.
   - This is why let/const throw a SyntaxError on redeclaration.
   (more: 5_five.js)
   ============================================================ */

console.log("--- Q8 ---");
(function () {
    foo();
    var foo;
    function foo() {
        console.log(1);
    }
    foo = function () {
        console.log(2);
    };
    foo();
})();

(function () {
    dup(); // 3 -> the later declaration wins
    function dup() {
        console.log(1);
    }
    function dup() {
        console.log(3);
    }
})();


/* ============================================================
   Q9. var vs let vs const + "use strict"

   EXPLANATION — the differences:

                      var                 let                 const
   scope              FUNCTION            block               block
   hoisting           yes, = undefined    yes, TDZ            yes, TDZ
   redeclare          allowed             SyntaxError         SyntaxError
   reassign           yes                 yes                 NO (TypeError)
   must initialize    no                  no                  YES
   top-level in a     becomes a property  no                  no
   browser script     of window
   for-loop binding   one shared          new per iteration   new per iteration

   - var is function-scoped. It's only global when declared outside every
     function. It ignores blocks completely.
   - const protects the BINDING (the variable), not the value. Properties
     of a const object can change. Object.freeze stops that (shallow).

   The code:
       "use strict";
       const user = { name: "Abdo" };
       user.name = "Sara";   // allowed -> changing a property
       console.log(user.name); // Sara
       user = {};            // TypeError: Assignment to constant variable.
   The TypeError happens with OR without strict mode.

   "use strict" — what it's for:
   It turns silent mistakes into real errors. It does NOT change hoisting.
   Main changes:
   1. Assigning to an undeclared variable -> ReferenceError
      (instead of silently creating a global).
   2. `this` in a plain function call -> undefined
      (instead of the global object).
   3. Writing to a read-only property / deleting a non-deletable one
      -> TypeError (instead of failing silently).
   4. Also: no duplicate parameter names, no `with`.
   ES modules and class bodies are strict automatically.

   WATCH OUT
   - "var is global" and "var is hoisted to the top of the block" are
     both WRONG. var = function scope.
   - Name the error type (TypeError / ReferenceError), not just "an error".
   (more: 1_one.js for strict mode + undeclared assignment, 3_three.js and
   4_four.js for function vs block scope)
   ============================================================ */

console.log("--- Q9: var ignores blocks ---");
function scopeTest() {
    if (true) {
        var inside = 1; // hoisted to the top of scopeTest, not the block
    }
    console.log(inside); // 1
}
scopeTest();
console.log(typeof inside); // undefined -> not global

console.log("--- Q9: const binding vs value ---");
const user = { name: "Abdo" };
user.name = "Sara";
console.log(user.name); // Sara
try {
    user = {};
} catch (err) {
    console.log(err.name + ": " + err.message);
}

console.log("--- Q9: strict mode ---");
(function () {
    "use strict";
    try {
        undeclaredVar = 10;
    } catch (err) {
        console.log(err.name + ": " + err.message); // ReferenceError
    }
    function whoIsThis() {
        return this;
    }
    console.log(whoIsThis()); // undefined
    const ro = Object.freeze({ a: 1 });
    try {
        ro.a = 2;
    } catch (err) {
        console.log(err.name + ": " + err.message); // TypeError
    }
})();
