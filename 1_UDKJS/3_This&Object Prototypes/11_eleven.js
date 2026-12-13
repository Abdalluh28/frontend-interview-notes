// Run with: node 11_eleven.js
// Chapter 5 — Prototypes (part 3) + ES6 class: gaps for interviews
// (filled in after reviewing 6_six.js -> 10_ten.js)

/* ============================================================
   1. prototype vs [[Prototype]] vs __proto__

   Three names that people mix up:
   - [[Prototype]]          : the INTERNAL link every object has
                              (the next object in its chain)
   - Object.getPrototypeOf(x): the standard way to READ that link
   - x.__proto__            : old getter/setter for the same link
                              (works, but prefer getPrototypeOf)
   - Foo.prototype          : a normal PROPERTY that only functions have.
                              It is NOT Foo's own [[Prototype]].
                              It's the object that `new Foo()` will link
                              new instances to.
   ============================================================ */

console.log("--- prototype vs [[Prototype]] ---");
function Foo() {}
const f = new Foo();

console.log(Object.getPrototypeOf(f) === Foo.prototype);          // true  -> f is linked to Foo.prototype
console.log(Object.getPrototypeOf(Foo) === Foo.prototype);        // false -> Foo's OWN link is...
console.log(Object.getPrototypeOf(Foo) === Function.prototype);   // true  -> ...Function.prototype
console.log(f.prototype);                                         // undefined -> plain objects don't have .prototype
console.log(Object.getPrototypeOf(Foo.prototype) === Object.prototype); // true
console.log(Object.getPrototypeOf(Object.prototype));             // null -> end of every chain

/*
   Full chains:
   f   -> Foo.prototype      -> Object.prototype -> null
   Foo -> Function.prototype -> Object.prototype -> null

   WATCH OUT: when explaining `new`, say "links the new object's
   [[Prototype]] to Foo.prototype", never "to the prototype of Foo"
   (that sounds like Function.prototype).
*/


/* ============================================================
   2. WRITING A PROPERTY: SHADOWING ([[Put]] on the chain)

   READING follows the chain ([[Get]], 8_eight.js).
   WRITING obj.x = value does NOT change the prototype. If x exists
   higher in the chain, there are 3 cases:

   a) x is a normal writable data property up the chain
      -> a NEW own property x is created on obj (SHADOWING)
   b) x is read-only (writable: false) up the chain
      -> nothing happens (silent in non-strict, TypeError in strict)
      -> NO shadow is created
   c) x is a SETTER up the chain
      -> the setter is called, NO shadow is created

   Only Object.defineProperty() always creates an own property.
   ============================================================ */

console.log("--- a) normal property: assignment shadows ---");
const base = { color: "red" };
const child = Object.create(base);
child.color = "blue";
console.log(child.color, base.color);        // blue red -> base untouched
console.log(Object.hasOwn(child, "color"));  // true -> new own property

console.log("--- b) read-only up the chain: no shadow ---");
const locked = {};
Object.defineProperty(locked, "id", { value: 1, writable: false });
const lockedChild = Object.create(locked);
lockedChild.id = 99;                             // silently ignored (non-strict file)
console.log(lockedChild.id, Object.hasOwn(lockedChild, "id")); // 1 false

(function () {
    "use strict";
    try {
        lockedChild.id = 99;
    } catch (err) {
        console.log(err.name);                   // TypeError
    }
})();

console.log("--- c) setter up the chain: setter runs, no shadow ---");
const withSetter = {
    set label(v) {
        this._label = v.toUpperCase();
    },
};
const setterChild = Object.create(withSetter);
setterChild.label = "hi";
console.log(setterChild._label);                    // HI -> setter ran with this = setterChild
console.log(Object.hasOwn(setterChild, "label"));   // false -> no shadow

console.log("--- d) MUTATING a shared object is NOT assignment ---");
/*
   arr.push(...) or obj.list.x = ... first READS the property ([[Get]]),
   finds the SHARED object on the prototype, then changes that object.
   No assignment to the property itself happens -> no shadow.
   This is why shared arrays/objects on a prototype are a classic bug.
*/
function Team() {}
Team.prototype.members = [];   // ONE array for every instance
const t1 = new Team();
const t2 = new Team();
t1.members.push("Abdo");
console.log(t2.members);                    // [ 'Abdo' ] -> shared!
console.log(Object.hasOwn(t1, "members"));  // false

t1.members = ["only t1"];                   // this IS assignment -> shadow
console.log(t1.members, t2.members);        // [ 'only t1' ] [ 'Abdo' ]

/*
   Fix: put per-instance data in the constructor (this.members = [])
   or as a class field. Put only METHODS on the prototype.

   Also remember 10_ten.js: obj.count++ is READ then ASSIGN, so it
   shadows (it's case a), unlike push.
*/


/* ============================================================
   3. INHERITANCE BETWEEN TWO CONSTRUCTOR FUNCTIONS
      ("what does `extends` do under the hood?")

   Two things must be linked:
   1. instance data : call the parent constructor with the child's this
   2. methods       : Child.prototype must delegate to Parent.prototype
   Then fix the .constructor property (9_nine.js trap).
   ============================================================ */

console.log("--- Constructor inheritance (pre-class) ---");
function Animal(name) {
    this.name = name;
}
Animal.prototype.speak = function () {
    return this.name + " makes a sound";
};

function Dog(name, breed) {
    Animal.call(this, name);   // 1) parent sets its fields on OUR this
    this.breed = breed;
}
Dog.prototype = Object.create(Animal.prototype); // 2) link the methods
Dog.prototype.constructor = Dog;                 // 3) restore .constructor
Dog.prototype.bark = function () {
    return this.name + " barks";
};

const rex = new Dog("Rex", "lab");
console.log(rex.speak());              // Rex makes a sound -> found on Animal.prototype
console.log(rex.bark());               // Rex barks
console.log(rex instanceof Animal);    // true
console.log(rex.constructor === Dog);  // true (false without step 3)
// Chain: rex -> Dog.prototype -> Animal.prototype -> Object.prototype -> null

/*
   WATCH OUT — two wrong versions people write:
   - Dog.prototype = Animal.prototype
       -> SAME object: adding bark to Dog also adds it to every Animal
   - Dog.prototype = new Animal()
       -> runs the Animal constructor for no reason and puts an
          unwanted `name: undefined` on Dog.prototype
*/

console.log("--- The same thing with class ---");
class Animal2 {
    constructor(name) {
        this.name = name;
    }
    speak() {
        return this.name + " makes a sound";
    }
    static create(name) {
        return new this(name);
    }
}
class Dog2 extends Animal2 {
    constructor(name, breed) {
        super(name);           // = Animal.call(this, name), but REQUIRED before using this
        this.breed = breed;
    }
}
console.log(Object.getPrototypeOf(Dog2.prototype) === Animal2.prototype); // true -> methods chain
console.log(Object.getPrototypeOf(Dog2) === Animal2);                     // true -> statics chain too
console.log(Dog2.create("Max") instanceof Dog2);                          // true -> static inherited

/*
   `extends` sets up TWO chains:
   - Dog2.prototype -> Animal2.prototype   (instance methods)
   - Dog2           -> Animal2             (static methods)
   The constructor-function version above only sets up the first one.
*/

console.log("--- this before super() ---");
class Broken extends Animal2 {
    constructor() {
        this.x = 1;            // using this before super()
        super("x");
    }
}
try {
    new Broken();
} catch (err) {
    console.log(err.name);     // ReferenceError
}


/* ============================================================
   4. class vs CONSTRUCTOR FUNCTION: THE REAL DIFFERENCES

   class is mostly syntax over prototypes (10_ten.js), but NOT 100%:
   1. Must be called with new
   2. Hoisted, but in the TDZ (like let) -> ReferenceError before the line
   3. The class body is ALWAYS strict mode
   4. Methods are non-enumerable (don't show up in for...in)
   5. In a subclass, this is not available until super() runs
   ============================================================ */

console.log("--- 1) must use new ---");
class Point {
    constructor(x) {
        this.x = x;
    }
    show() {
        return this.x;
    }
}
try {
    Point(1);
} catch (err) {
    console.log(err.name + ": " + err.message);
    // TypeError: Class constructor Point cannot be invoked without 'new'
}
function OldPoint(x) {
    this.x = x;
}
OldPoint(1);                   // no error! this = globalThis (non-strict)
console.log(globalThis.x);     // 1 -> accidental global
delete globalThis.x;

console.log("--- 2) TDZ ---");
try {
    new Later();
} catch (err) {
    console.log(err.name);     // ReferenceError (a function declaration would work here)
}
class Later {}

console.log("--- 3) always strict -> lost this is undefined ---");
const p = new Point(5);
const lostShow = p.show;
try {
    lostShow();
} catch (err) {
    console.log(err.name);     // TypeError -> this is undefined, not globalThis
}
// (This is why a React class handler passed as onClick={this.handleClick} throws.)

console.log("--- 4) methods are non-enumerable ---");
OldPoint.prototype.show = function () {
    return this.x;
};
const keysOld = [];
for (const k in new OldPoint(1)) keysOld.push(k);
const keysNew = [];
for (const k in new Point(1)) keysNew.push(k);
console.log(keysOld);          // [ 'x', 'show' ] -> inherited method shows up
console.log(keysNew);          // [ 'x' ]         -> class method hidden


/* ============================================================
   5. HOW instanceof WORKS (+ implementing it)

   obj instanceof Ctor:
   walk obj's chain with Object.getPrototypeOf, and return true if any
   link === Ctor.prototype. Reaching null -> false.
   Primitives -> false (they aren't objects).

   It checks the CURRENT Ctor.prototype, so replacing it later
   breaks instanceof for old instances.
   ============================================================ */

console.log("--- myInstanceof ---");
function myInstanceof(obj, Ctor) {
    if (typeof Ctor !== "function") {
        throw new TypeError("Right-hand side of 'instanceof' is not callable");
    }
    if (obj === null || (typeof obj !== "object" && typeof obj !== "function")) {
        return false;          // primitives are never instances
    }
    let proto = Object.getPrototypeOf(obj);
    while (proto !== null) {
        if (proto === Ctor.prototype) return true;
        proto = Object.getPrototypeOf(proto);
    }
    return false;
}
console.log(myInstanceof(rex, Animal));                 // true
console.log(myInstanceof(rex, Array));                  // false
console.log(myInstanceof(5, Number));                   // false (5 instanceof Number is false too)
console.log(myInstanceof(new Number(5), Number));       // true  (boxed object)
console.log(myInstanceof(Object.create(null), Object)); // false (no chain at all)

console.log("--- instanceof can change if .prototype is replaced ---");
function Car() {}
const oldCar = new Car();
Car.prototype = {};
console.log(oldCar instanceof Car);   // false -> oldCar is linked to the OLD prototype object


/* ============================================================
   6. IMPLEMENTING new (myNew)

   The 4 steps of new, as code:
   1+2. create an object linked to Ctor.prototype
   3.   call Ctor with this = that object
   4.   if Ctor returned an object/function, return it; else the new object
   ============================================================ */

console.log("--- myNew ---");
function myNew(Ctor, ...args) {
    const obj = Object.create(Ctor.prototype);      // steps 1 + 2
    const result = Ctor.apply(obj, args);           // step 3 (apply takes an ARRAY)
    const isObject =
        (typeof result === "object" && result !== null) ||
        typeof result === "function";
    return isObject ? result : obj;                 // step 4
}

function User(name) {
    this.name = name;
}
User.prototype.greet = function () {
    return "Hi " + this.name;
};
const u = myNew(User, "Abdo");
console.log(u.greet());            // Hi Abdo
console.log(u instanceof User);    // true

function ReturnsObj() {
    this.a = 1;
    return { x: 1 };
}
function ReturnsPrim() {
    this.b = 1;
    return 5;
}
console.log(myNew(ReturnsObj), new ReturnsObj());   // { x: 1 } { x: 1 } -> created object discarded
console.log(myNew(ReturnsPrim), new ReturnsPrim()); // ReturnsPrim { b: 1 } ReturnsPrim { b: 1 } -> primitive ignored

/*
   WATCH OUT:
   - Ctor.apply(obj, ...args) is WRONG: apply wants ONE array.
     Use apply(obj, args) or call(obj, ...args).
     (Apply = Array, Call = Comma-separated)
   - `result instanceof Object` almost works, but fails for objects with
     no Object.prototype in the chain (Object.create(null)). Use typeof.
*/
