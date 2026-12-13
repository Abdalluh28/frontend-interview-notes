// Run with: node 2_two.js
// ES6 part 2 — default params, destructuring, template literals, arrow functions

/* ============================================================
   1. DEFAULT PARAMETERS

   The default is used ONLY when the value is undefined
   (missing OR passed undefined). 
   null, 0, "" do NOT trigger it.
   Defaults are evaluated at CALL time, left to right, so a later
   param can use an earlier one.
   ============================================================ */

console.log("--- 1. default params ---");
{
    function foo(a = 1, b = 2) {
        console.log(a, b);
    }
    foo();             // 1 2
    foo(undefined, 5); // 1 5
    foo(null, 0);      // null 0   -> null/0 are real values

    const greet = (name, msg = `hi ${name}`) => msg;
    console.log(greet("abdo")); // hi abdo
}

/* ============================================================
   2. DESTRUCTURING

   Array -> by POSITION.   Object -> by KEY NAME.
   { a: x } = obj   means: SOURCE key a -> TARGET variable x
   (reversed from normal `target = source`).

   - missing values -> undefined
   - defaults: only for undefined (same rule as params)
   - rename + default: const { a: x = 10 } = obj
   - nested:          const { address: { city } } = user
   - swap:            [a, b] = [b, a]

   WATCH OUT: destructuring undefined/null -> TypeError.
   Common bug: function f({ id }) called with no argument.
   Fix: function f({ id } = {}).
   WATCH OUT: assigning (not declaring) an object pattern needs ( ):
   ({ a, b } = obj);  otherwise { is read as a block -> SyntaxError.
   ============================================================ */

console.log("--- 2. destructuring ---");
{
    const [a, b, c, d] = [1, 2, 3];
    console.log(a, b, c, d); // 1 2 3 undefined

    const [x = 10, y = 20] = [1];
    console.log(x, y); // 1 20

    const [first, , third] = [1, 2, 3]; // skip with a hole
    console.log(first, third); // 1 3

    const user = { id: 7, name: "abdo", address: { city: "Cairo" } };
    const { name: userName, role = "dev", address: { city } } = user;
    console.log(userName, role, city); // abdo dev Cairo

    let p = 1, q = 2;
    [p, q] = [q, p];
    console.log(p, q); // 2 1

    let m, n;
    ({ m, n } = { m: "M", n: "N" });
    console.log(m, n); // M N

    function bad({ id }) { return id; }
    function good({ id } = {}) { return id; }
    try {
        bad();
    } catch (e) {
        console.log(e.name); // TypeError (Cannot destructure property 'id' of 'undefined')
    }
    console.log(good()); // undefined
}

/* ============================================================
   3. TEMPLATE LITERALS

   Backticks: ${expression} inside, and multi-line strings.

   [SKIP] tagged templates: tag`...` calls tag(strings, ...values).
   Used by libraries (styled-components, graphql), rarely asked.
   ============================================================ */

console.log("--- 3. template literals ---");
{
    const name = "John", age = 30;
    console.log(`Hello ${name}, you are ${age + 1} next year`); // Hello John, you are 31 next year

    // [SKIP]
    function tag(strings, ...values) {
        return [strings, values];
    }
    console.log(tag`Hello ${name}, you are ${age} years old`);
    // [ [ 'Hello ', ', you are ', ' years old' ], [ 'John', 30 ] ]
}

/* ============================================================
   4. ARROW FUNCTIONS

   - always EXPRESSIONS (no arrow declaration -> not hoisted like
     function declarations)
   - NO own `this`: lexical this, taken from the enclosing scope
     where the arrow is DEFINED (not where it's called).
     call/apply/bind can't change it.
   - NO own `arguments`: use rest params (...args) instead.
   - can't be used with `new` -> TypeError, and have no .prototype.

   WATCH OUT: an object literal { } is NOT a scope. An arrow method in
   an object literal takes `this` from OUTSIDE the object:
     - browser script: window, and window.name is "" -> logs "" (not undefined!)
     - Node CommonJS file: module.exports ({}) -> logs undefined
   WATCH OUT: returning an object needs ( ): () => ({ a: 1 })
   () => { a: 1 } is a block with a label, returns undefined.
   ============================================================ */

console.log("--- 4. arrow functions ---");
{
    const obj = {
        name: "abdo",
        arrow: () => this.name,
        regular() { return this.name; },
        delayed() {
            // arrow inside a regular method: takes the method's this
            return [1].map(() => this.name);
        },
    };
    console.log(obj.arrow());   // undefined  (Node: this = module.exports)
    console.log(obj.regular()); // abdo
    console.log(obj.delayed()); // [ 'abdo' ]

    function outer() {
        const inner = () => arguments; // outer's arguments
        return inner();
    }
    console.log(outer(1, 2, 3)); // [Arguments] { '0': 1, '1': 2, '2': 3 }  (NOT an array)

    const Arrow = () => {};
    try {
        new Arrow();
    } catch (e) {
        console.log(e.name, "-", e.message); // TypeError - Arrow is not a constructor
    }

    const noReturn = () => { a: 1 };
    const withReturn = () => ({ a: 1 });
    console.log(noReturn(), withReturn()); // undefined { a: 1 }
}
/* WATCH OUT (old note was wrong): at the TOP level, `arguments` in an
   arrow is a ReferenceError in the browser and in ES modules, but in a
   Node CommonJS file it does NOT throw: it finds the hidden module
   wrapper function's arguments. Interview answer: ReferenceError. */
