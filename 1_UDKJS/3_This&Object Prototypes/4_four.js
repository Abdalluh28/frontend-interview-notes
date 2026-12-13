// Run with: node 4_four.js
// Chapter 2 — this All Makes Sense Now! (part 3: precedence + determining this)

/* ============================================================
   PRECEDENCE: WHEN MORE THAN ONE RULE APPLIES

   The 4 rules:
   1. default binding
   2. implicit binding
   3. explicit binding
   4. new binding

   Final order (highest first):

       new  >  explicit  >  implicit  >  default

   Default binding is obviously the lowest — it's only used when nothing
   else applies. The demos below prove the rest.
   ============================================================ */

function foo() {
    console.log(this.a);
}


/* ============================================================
   EXPLICIT > IMPLICIT
   ============================================================ */

console.log("--- explicit beats implicit ---");
var obj1 = {
    a: 2,
    foo: foo,
};
var obj2 = {
    a: 3,
    foo: foo,
};
obj1.foo();          // 2
obj2.foo();          // 3
obj1.foo.call(obj2); // 3 -> call wins over obj1.
obj2.foo.call(obj1); // 2


/* ============================================================
   NEW > IMPLICIT
   ============================================================ */

console.log("--- new beats implicit ---");
function setA(something) {
    this.a = something;
}
var holder = {
    setA: setA,
};
holder.setA(2);
console.log(holder.a); // 2 -> implicit binding

var created = new holder.setA(4);
console.log(holder.a);  // 2 -> holder was NOT changed
console.log(created.a); // 4 -> `this` was the new object


/* ============================================================
   NEW > EXPLICIT

   You can't write  new foo.call(obj)  — call/apply can't be used with new:
   ============================================================ */

console.log("--- new + call is not allowed ---");
try {
    new foo.call(obj1); // parsed as new (foo.call)(obj1)
} catch (err) {
    console.log(err.name + ": " + err.message); // TypeError
}

/*
   But you CAN use new on a function made by bind.
   new wins: the hard-bound `this` is ignored, and `this` is the new object.
*/

console.log("--- new overrides bind ---");
function Foo() {
    console.log(this.name); // undefined -> `this` is the NEW object, not obj
    this.name = "New Binding";
}
const obj = { name: "Explicit Binding" };

const BoundFoo = Foo.bind(obj);
const bar = new BoundFoo();
console.log(bar.name); // New Binding
console.log(obj.name); // Explicit Binding -> obj was not touched

/*
   Why would JS allow this?
   new ignores the bound `this`, but it KEEPS the pre-filled arguments.
   That lets you pre-set some constructor arguments:
*/

console.log("--- new keeps bind's pre-filled arguments ---");
function Point(x, y) {
    this.x = x;
    this.y = y;
}
const PointAtX10 = Point.bind(null, 10);
const p = new PointAtX10(20);
console.log(p.x, p.y); // 10 20


/* ============================================================
   DETERMINING `this` — ASK THESE QUESTIONS IN ORDER
   ============================================================ */

console.log("--- 1. called with new? -> the new object ---");
function Counter() {
    this.value = 42;
}
const c = new Counter();
console.log(c.value); // 42

console.log("--- 2. called with call/apply/bind? -> that object ---");
function showName() {
    console.log(this.name);
}
showName.call({ name: "Explicit Binding" });  // Explicit Binding
const boundShow = showName.bind({ name: "Hard Binding" });
boundShow();                                  // Hard Binding

console.log("--- 3. called on an object (obj.fn() / obj['fn']())? -> that object ---");
const owner = {
    name: "Implicit Binding",
    showName: showName,
};
owner.showName();    // Implicit Binding
owner["showName"](); // Implicit Binding (bracket notation counts too)

console.log("--- 4. none of the above -> default binding ---");
function whoAmI() {
    return this === globalThis ? "global object" : this;
}
function whoAmIStrict() {
    "use strict";
    return this;
}
console.log(whoAmI());       // global object (window in browsers, global in Node)
console.log(whoAmIStrict()); // undefined


/* ============================================================
   COMBINING NEW AND EXPLICIT BINDING (one more check)
   ============================================================ */

console.log("--- bind + new: the bound object stays empty ---");
function setValue() {
    this.value = 42;
}
const target = {};
const boundSetValue = setValue.bind(target);
const baz = new boundSetValue();
console.log(baz.value);    // 42
console.log(target.value); // undefined
