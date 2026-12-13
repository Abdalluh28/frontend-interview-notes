// Run with: node 10_ten.js
// Chapter 5 — Prototypes (part 2) + Chapter 6 / Appendix A — Delegation and ES6 class

/* ============================================================
   INTROSPECTION

   Introspection = asking an object who it delegates to
   (what's in its prototype chain).
   ============================================================ */

function Foo() {}
var a = new Foo();

console.log("--- instanceof ---");
console.log(a instanceof Foo); // true
/*
   a instanceof Foo really asks:
   "does Foo.prototype appear ANYWHERE in a's prototype chain?"
   It needs a FUNCTION on the right side, so it can't compare two
   plain objects.
*/

console.log("--- isPrototypeOf (cleaner) ---");
console.log(Foo.prototype.isPrototypeOf(a)); // true
/*
   b.isPrototypeOf(a) asks:
   "does b appear anywhere in a's prototype chain?"
   Works with any two objects, no function needed.
*/
var parentObj = {};
var childObj = Object.create(parentObj);
console.log(parentObj.isPrototypeOf(childObj)); // true

console.log("--- Object.getPrototypeOf ---");
console.log(Object.getPrototypeOf(a) === Foo.prototype); // true
// returns only the FIRST (direct) link in the chain

console.log("--- __proto__ (dunder proto) ---");
console.log(a.__proto__ === Foo.prototype); // true
/*
   __proto__ is NOT a real own property of `a`.
   It's a getter/setter that lives on Object.prototype and reads/writes
   the internal [[Prototype]] link. Prefer Object.getPrototypeOf /
   Object.setPrototypeOf in real code.
*/
console.log(a.hasOwnProperty("__proto__")); // false


/* ============================================================
   Object.create()

   Object.create(proto) makes a NEW object whose [[Prototype]] is proto.
   No constructor function, no .prototype, no new — just the link.
   ============================================================ */

console.log("--- Object.create ---");
var foo = {
    someFun() {
        return "found on foo";
    },
};
var bar = Object.create(foo);
console.log(bar.someFun()); // found on foo -> not on bar, so delegated to foo
console.log(bar.hasOwnProperty("someFun")); // false

/*
   Special case: Object.create(null)
   Creates an object with NO prototype at all — not even Object.prototype.
   Useful as a pure "dictionary" (no inherited keys like toString to
   collide with), and as the safe DMZ object in 5_five.js.
*/

console.log("--- Object.create(null) ---");
var dict = Object.create(null);
console.log(dict instanceof Object); // false
console.log(dict.toString);          // undefined -> nothing inherited
console.log("toString" in {});       // true -> a normal {} inherits it


/* ============================================================
   DELEGATION BEHAVIOR

   When you read a property:
   1. the engine looks on the object itself
   2. if not found, it follows [[Prototype]] to the next object
   3. repeats until found, or until the chain ends (null) -> undefined
   ============================================================ */

console.log("--- Following the chain ---");
var grand = { level: "grand" };
var mid = Object.create(grand);
var leaf = Object.create(mid);
console.log(leaf.level); // grand -> leaf -> mid -> grand

/*
   Mutual (circular) delegation is NOT allowed:
   if a delegates to b, you can't make b delegate to a — that would make
   an infinite chain, so JS throws a TypeError.
*/

console.log("--- Circular delegation throws ---");
var objA = {};
var objB = Object.create(objA); // objB -> objA
try {
    Object.setPrototypeOf(objA, objB); // objA -> objB -> objA ... loop!
} catch (err) {
    console.log(err.name + ": " + err.message); // TypeError
}


/* ============================================================
   ES6 class: STILL DELEGATION

   class is nicer syntax, but the mechanism is the same:
   - methods live on Foo.prototype (ONE copy, shared by all instances)
   - instances are linked to it by [[Prototype]]
   ============================================================ */

console.log("--- class methods live on the prototype ---");
class Person {
    constructor(name) {
        this.name = name; // own property on each instance
    }
    hello() {
        return "hi, " + this.name;
    }
}
const p1 = new Person("Abdo");
const p2 = new Person("Sara");
console.log(p1.hello === p2.hello);            // true -> shared
console.log(p1.hasOwnProperty("hello"));        // false
console.log(Person.prototype.hasOwnProperty("hello")); // true

/*
   Because it's a live link (not a copy), changing the prototype later
   affects ALL instances, even ones already created:
*/

console.log("--- Changing the prototype affects existing instances ---");
Person.prototype.bye = function () {
    return "bye, " + this.name;
};
console.log(p1.bye()); // bye, Abdo -> p1 existed before bye was added


/* ============================================================
   SHARED DATA IN A CLASS

   Class FIELDS create a separate property on EACH instance.
   There's no class syntax to put shared DATA on the prototype.

   Options for shared data:
   - static field: lives on the class itself (modern, usual choice)
   - put it on the prototype by hand (what the book shows)
   ============================================================ */

console.log("--- Fields are per instance ---");
class C {
    count = 0;        // each instance gets its OWN count
    static total = 0; // ONE value, on the class itself (C.total)
}
const c1 = new C();
const c2 = new C();
c1.count++;
console.log(c1.count, c2.count); // 1 0 -> not shared

C.total++;
console.log(C.total); // 1 -> shared, accessed through the class

C.prototype.sharedCount = 0; // the book's way: data on the prototype
console.log(c1.sharedCount, c2.sharedCount); // 0 0 -> both see the same one

/*
   Trap with prototype data: c1.sharedCount++ does NOT update the shared
   value — it reads 0 from the prototype, then creates an OWN property
   on c1 (shadowing).
*/
c1.sharedCount++;
console.log(c1.sharedCount, c2.sharedCount, C.prototype.sharedCount); // 1 0 0


/* ============================================================
   super vs this

   - this  : decided at CALL time (how the method is called — 2_two.js)
   - super : decided at DEFINITION time. A method remembers the object it
             was defined on (its "home object"), and super always means
             "the prototype of that home object".

   So if you borrow a method into another object, `this` follows the new
   call-site, but `super` still points to the ORIGINAL parent.
   ============================================================ */

console.log("--- super is fixed, this is dynamic ---");
class Parent {
    who() {
        return "Parent";
    }
}
class Child extends Parent {
    who() {
        return "Child -> super says " + super.who() + " | this.tag = " + this.tag;
    }
}
console.log(new Child().who()); // Child -> super says Parent | this.tag = undefined

const borrower = {
    tag: "borrower",
    who: Child.prototype.who, // borrow the method
};
console.log(borrower.who());
// Child -> super says Parent | this.tag = borrower
// `this` changed to borrower, but super still points to Parent.prototype
