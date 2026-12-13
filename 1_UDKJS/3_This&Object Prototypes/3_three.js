// Run with: node 3_three.js
// Chapter 2 — this All Makes Sense Now! (part 2: explicit, hard and new binding)

/* ============================================================
   RULE 3: EXPLICIT BINDING

   call() and apply() take the object to use as `this` as their FIRST
   argument, then run the function right away.
   ============================================================ */

console.log("--- Explicit binding ---");
function foo() {
    console.log(this.a);
}
var obj = {
    a: 2,
};
foo.call(obj); // 2

/*
   Primitive as thisArg:
   - non-strict function: the primitive is "boxed" into its object wrapper
     (5 -> Number object, "hi" -> String object, true -> Boolean object)
   - strict function: the primitive is passed AS IS (no boxing)
*/

console.log("--- Primitive thisArg: boxed vs not boxed ---");
function sloppyType() {
    return typeof this;
}
function strictType() {
    "use strict";
    return typeof this;
}
console.log(sloppyType.call(5)); // object -> boxed into a Number object
console.log(strictType.call(5)); // number -> passed as is


/* ============================================================
   HARD BINDING

   Explicit binding alone doesn't fix "implicitly lost" (2_two.js),
   because whoever calls the function later can call it any way they like.

   Hard binding = wrap the call so `this` is forced EVERY time.
   ============================================================ */

console.log("--- Hard binding by hand ---");
var bar = function () {
    foo.call(obj); // always obj, no matter how bar is called
};
bar();                 // 2
setTimeout(bar, 0);    // 2 (printed later)
bar.call(globalThis);  // 2 -> trying to override `this` of bar does nothing

/*
   bind() is the built-in way to hard bind.
   It does NOT run the function — it returns a NEW function
   with `this` hard bound to the value you pass.
*/

console.log("--- Hard binding with bind ---");
var bound = foo.bind(obj);
bound(); // 2

/*
   Browser example:
       button.addEventListener("click", obj.greet.bind(obj)); // hard binding
*/


/* ============================================================
   BIND EDGE CASES (interviewers love these)
   ============================================================ */

console.log("--- bind twice: the FIRST bind wins ---");
function getX() {
    return this.x;
}
const g = getX.bind({ x: 1 }).bind({ x: 2 });
console.log(g()); // 1
/*
   The bound function ignores whatever `this` it is called with.
   The second bind only sets `this` for the outer wrapper,
   which the inner bound function ignores anyway.
*/

console.log("--- call/apply can't change `this` of a bound function ---");
const h = getX.bind({ x: 1 });
console.log(h.call({ x: 99 })); // 1

console.log("--- bind can pre-fill arguments ---");
function add(a, b) {
    return a + b;
}
const add5 = add.bind(null, 5); // `this` not needed -> null
console.log(add5(3)); // 8 -> this is PARTIAL APPLICATION (see 5_five.js)


/* ============================================================
   IMPLEMENTING BIND YOURSELF (common coding question)

   How to think about it:
   1. Where does it live? On every function -> Function.prototype.myBind
   2. Who is the function being bound? `this` inside myBind
      (fn.myBind(obj) -> `this` is fn)
   3. What does it return? A NEW function. It does not run fn now.
   4. Arguments: merge the pre-filled ones with the ones passed later
      -> fn.apply(thisArg, [...boundArgs, ...laterArgs])
   5. Write myBind with a regular `function`, NOT an arrow,
      otherwise `this` would not be the function being bound.
   6. (Bonus) Support `new`: if the bound function is called with new,
      ignore thisArg and use the new object (see 4_four.js for why).
   ============================================================ */

// basic version (enough for most interviews)
Function.prototype.myBind = function (thisArg, ...boundArgs) {
    const fn = this;
    if (typeof fn !== "function") {
        throw new TypeError("myBind must be called on a function");
    }
    return function (...laterArgs) {
        return fn.apply(thisArg, [...boundArgs, ...laterArgs]);
    };
};

// full version (also supports `new`)
Function.prototype.myBindFull = function (thisArg, ...boundArgs) {
    const fn = this;
    if (typeof fn !== "function") {
        throw new TypeError("myBindFull must be called on a function");
    }
    function boundFn(...laterArgs) {
        const calledWithNew = this instanceof boundFn;
        return fn.apply(calledWithNew ? this : thisArg, [...boundArgs, ...laterArgs]);
    }
    // so objects created with `new boundFn()` inherit from fn.prototype
    if (fn.prototype) {
        boundFn.prototype = Object.create(fn.prototype);
    }
    return boundFn;
};

console.log("--- myBind ---");
function greet(greeting, punct) {
    return `${greeting}, ${this.name}${punct}`;
}
const alice = { name: "Alice" };
const hiAlice = greet.myBind(alice, "Hi");
console.log(hiAlice(".")); // Hi, Alice.

console.log("--- myBindFull with new ---");
function Point(x, y) {
    this.x = x;
    this.y = y;
}
const P = Point.myBindFull({ ignored: true }, 10);
const p = new P(20);
console.log(p.x, p.y, p instanceof Point); // 10 20 true


/* ============================================================
   BONUS: IMPLEMENTING CALL AND APPLY

   Trick: temporarily put the function on the object and call it as a
   method -> implicit binding sets `this` for us.
   Use a Symbol as the key so we never overwrite a real property.
   ============================================================ */

Function.prototype.myCall = function (thisArg, ...args) {
    const ctx = thisArg == null ? globalThis : Object(thisArg);
    const key = Symbol("fn");
    ctx[key] = this;
    const result = ctx[key](...args);
    delete ctx[key];
    return result;
};

Function.prototype.myApply = function (thisArg, args = []) {
    return this.myCall(thisArg, ...args);
};

console.log("--- myCall / myApply ---");
console.log(greet.myCall(alice, "Hi", "!"));       // Hi, Alice!
console.log(greet.myApply(alice, ["Hello", "?"])); // Hello, Alice?


/* ============================================================
   API CALL "CONTEXTS"

   Some built-ins take an optional extra argument that becomes `this`
   for your callback, so you don't need bind.
   ============================================================ */

console.log("--- forEach with a context argument ---");
function logWithId(el) {
    console.log(el, this.id);
}
var ctxObj = {
    id: "awesome",
};
[1, 2, 3].forEach(logWithId, ctxObj); // 1 awesome / 2 awesome / 3 awesome

/*
   Internally, forEach calls the callback once PER element, roughly:
       logWithId.call(ctxObj, 1);
       logWithId.call(ctxObj, 2);
       logWithId.call(ctxObj, 3);

   Same result with bind:
       [1, 2, 3].forEach(logWithId.bind(ctxObj));

   NOT the same: apply runs the function ONCE and spreads the array
   into separate arguments. It does not loop.
*/

console.log("--- apply does NOT loop ---");
logWithId.apply(ctxObj, [1, 2, 3]); // 1 awesome  (once! same as .call(ctxObj, 1, 2, 3))


/* ============================================================
   RULE 4: NEW BINDING

   JS has no special "constructor functions". Any regular function becomes
   a "constructor call" when it is called with `new`.

   When you call a function with `new`, 4 things happen:
   1. A brand new object is created.
   2. The new object's [[Prototype]] is linked to the function's .prototype
      (prototypes are covered in 9_nine.js and 10_ten.js).
   3. `this` inside the function is bound to the new object.
   4. Unless the function returns its OWN object, the new object is
      returned automatically.
   ============================================================ */

console.log("--- new binding ---");
function Foo(a) {
    this.a = a; // `this` is the new object
}
var made = new Foo(2);
console.log(made.a); // 2
console.log(Object.getPrototypeOf(made) === Foo.prototype); // true (step 2)

/*
   Step by step for  var made = new Foo(2):
   1. a new empty object is created          -> {}
   2. its [[Prototype]] is set to Foo.prototype
   3. inside Foo, `this` is that object      -> this.a = 2
   4. Foo returns nothing, so the new object is returned -> made
*/

console.log("--- new doesn't always return the new object ---");
function FooReturnsObj() {
    this.a = 1;          // set on the new object...
    return { a: 42 };    // ...which is thrown away for this one
}
console.log(new FooReturnsObj().a); // 42

function FooReturnsPrimitive() {
    this.a = 1;
    return 5;            // primitives are ignored
}
console.log(new FooReturnsPrimitive().a); // 1
