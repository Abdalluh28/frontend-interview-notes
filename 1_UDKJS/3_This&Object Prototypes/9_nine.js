// Run with: node 9_nine.js
// Chapter 4 — Mixing (Up) "Class" Objects + Chapter 5 — Prototypes (part 1)

/* ============================================================
   OOP VOCABULARY (from class-based languages)

   OOP: a way of programming where objects represent things, with
   properties (data) and methods (behavior).

   - Class      : a blueprint for creating objects.
   - Instance   : an object built from a class.
                  Think of a building: the class is the blueprint, and to
                  get a real house you must BUILD (instantiate) it.
   - Constructor: a function that runs when a new instance is created,
                  to initialize its properties.
   - Inheritance: a child class gets the parent's properties and methods,
                  and can override some of them.
                  In class-based languages (Java, C++) the child gets a
                  COPY of the parent's behavior.
   - Polymorphism: different classes share the same method NAME but each
                  has its own behavior, so you can call obj.speak() without
                  caring which kind of object it is.
   ============================================================ */


/* ============================================================
   DOES JS HAVE CLASSES?

   The `class` keyword exists since ES6 — but under the hood there are
   still NO real classes. `class` is mostly syntax on top of functions and
   prototypes (see 10_ten.js).

   The key difference from real classes:
   - classes COPY behavior from blueprint to instance (and parent to child)
   - JS only LINKS objects to other objects (delegation), nothing is copied
   ============================================================ */

console.log("--- A class is really a function ---");
class Animal {
    speak() {
        return "...";
    }
}
console.log(typeof Animal); // function

console.log("--- Polymorphism: same method name, different behavior ---");
class Dog extends Animal {
    speak() {
        return "Woof";
    }
}
class Cat extends Animal {
    speak() {
        return "Meow";
    }
}
[new Dog(), new Cat(), new Animal()].forEach((a) => console.log(a.speak()));
// Woof / Meow / ...


/* ============================================================
   MIXINS

   Since JS objects don't copy behavior automatically, developers fake
   the "copy" part of classes with MIXINS: manually copy properties and
   methods from one object into another, without inheritance.
   ============================================================ */

console.log("--- Explicit mixin ---");
function mixin(sourceObj, targetObj) {
    for (const key in sourceObj) {
        if (!(key in targetObj)) { // only copy what the target doesn't have
            targetObj[key] = sourceObj[key];
        }
    }
    return targetObj;
}

const Vehicle = {
    engines: 1,
    ignition() {
        return "Turning on my engine.";
    },
};
const Car = mixin(Vehicle, {
    wheels: 4,
});
console.log(Car.engines, Car.wheels); // 1 4
console.log(Car.ignition());          // Turning on my engine.

/*
   Careful: functions are not really duplicated — only the REFERENCE is
   copied, so Car.ignition and Vehicle.ignition are the same function.
   And nested objects are shared too (it's a shallow copy).
   The modern one-liner for this is Object.assign(target, source).
*/
console.log(Car.ignition === Vehicle.ignition); // true


/* ============================================================
   PROTOTYPES

   Every object has an internal [[Prototype]] link to another object.
   If a property isn't found on the object, [[Get]] follows that link
   and looks on the prototype, then ITS prototype, and so on
   (the prototype chain). This is how objects "inherit".

   new Foo() links the new object to Foo.prototype (3_three.js, step 2).
   ============================================================ */

console.log("--- new links the object to Foo.prototype ---");
function Foo() {}
var a = new Foo();
console.log(Object.getPrototypeOf(a) === Foo.prototype); // true

/*
   JS doesn't copy methods from a "class" into a new object.
   It just creates a LINK from the new object to Foo.prototype.
   That's why the book prefers the word DELEGATION over inheritance.
*/

console.log("--- Methods are shared, not copied ---");
Foo.prototype.hello = function () {
    return "hello from Foo.prototype";
};
var a2 = new Foo();
console.log(a.hello());             // works for a, created BEFORE the method!
console.log(a.hello === a2.hello);  // true -> one function, shared by link
console.log(a.hasOwnProperty("hello")); // false -> it lives on the prototype


/* ============================================================
   THE .constructor TRAP

   a.constructor does NOT mean "the function that constructed a".
   Foo.prototype simply has a `constructor` property pointing to Foo,
   and `a` finds it by delegation.
   If you replace Foo.prototype with a new object, that property is gone.
   ============================================================ */

console.log("--- .constructor is just a delegated property ---");
function Bar() {}
var b1 = new Bar();
console.log(b1.constructor === Bar); // true (found on Bar.prototype)

Bar.prototype = {}; // replaced with a NEW object (no constructor property)
var b2 = new Bar();
console.log(b2.constructor === Bar);    // false
console.log(b2.constructor === Object); // true -> delegated up to Object.prototype

/*
   b2 -> Bar.prototype (the new {}, no constructor) -> Object.prototype
   Object.prototype.constructor is Object, so that's what we get.
*/


/* ============================================================
   CHANGING AN OBJECT'S PROTOTYPE

   Object.setPrototypeOf(obj, proto) changes the link after creation.
   (It works, but it's slow — prefer Object.create, see 10_ten.js.)
   ============================================================ */

console.log("--- Object.setPrototypeOf ---");
const greeter = {
    greet() {
        return "hi from greeter";
    },
};
const someone = {};
Object.setPrototypeOf(someone, greeter);
console.log(someone.greet()); // hi from greeter
