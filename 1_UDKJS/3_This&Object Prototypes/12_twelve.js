// Run with: node 12_twelve.js
// INTERVIEW QUESTIONS — this & Object Prototypes (session: Nov 24 -> Dec 3)
// Every question from the session, with the model answer and WATCH OUT notes.
// Score = my score in the session.

/*
   NODE vs BROWSER
   Some questions assume a NON-STRICT SCRIPT IN THE BROWSER (window,
   button, React). Those parts are written as comments with the browser
   output. Everything that is real code below runs in Node.
*/

/* ============================================================
   Q1. Implement Function.prototype.bind            (score 7/10)

   bind does NOT call the function. It returns a NEW function whose
   `this` is hard-bound to thisArg, and it can pre-fill arguments
   (partial application). call/apply invoke immediately.

   Edge case: `new` beats hard binding. If the bound function is
   called with new, ignore thisArg and use the new object.

   WATCH OUT
   - Use new.target to detect `new`. `this instanceof boundFn` has
     false positives: bound.call(new bound()) looks like a new call.
   - Native bind also sets name ("bound greet") and length, and throws
     a TypeError for `new` on a bound arrow function. Mention it.
   - I had memorized this. An interviewer will ask "why is this line
     here?" for every line. Know the why.
   ============================================================ */

console.log("--- Q1: myBind ---");
Function.prototype.myBind = function (thisArg, ...boundArgs) {
    const fn = this;
    if (typeof fn !== "function") {
        throw new TypeError("myBind must be called on a function");
    }
    function boundFn(...laterArgs) {
        const ctx = new.target ? this : thisArg; // new beats hard binding
        return fn.apply(ctx, [...boundArgs, ...laterArgs]);
    }
    if (fn.prototype) {
        boundFn.prototype = Object.create(fn.prototype); // see Q1b
    }
    return boundFn;
};

const person = { name: "Abdo" };
function greet(greeting, punctuation) {
    return `${greeting}, ${this.name}${punctuation}`;
}
const boundGreet = greet.myBind(person, "Hello");
console.log(boundGreet("!")); // Hello, Abdo!

/* ============================================================
   Q1b. Why boundFn.prototype = Object.create(fn.prototype)
        and not boundFn.prototype = fn.prototype?   (score 5/10)

   - fn.prototype directly -> both point to the SAME object. Adding a
     method to boundFn.prototype mutates fn.prototype for everyone.
   - Object.create(fn.prototype) -> a NEW empty object whose
     [[Prototype]] is fn.prototype. Reads go up the chain (inherits),
     writes stay on the new object (fn.prototype is safe).
   - Delete the block entirely -> new bound() is NOT linked to
     fn.prototype, so (new bound()) instanceof fn === false.

   WATCH OUT: I said "to allow overriding fn.prototype" — the goal is
   the opposite: inherit from it WITHOUT being able to overwrite it.
   And I skipped the third sub-question. Never skip one.
   ============================================================ */

console.log("--- Q1b ---");
function Shape() {}
const BoundShape = Shape.myBind(null);
console.log(new BoundShape() instanceof Shape); // true (thanks to Object.create)

/* ============================================================
   Q2. Predict the output — the 4 binding rules     (score 6/10)
   (non-strict script in the BROWSER)

   var label = "global";
   const obj = {
     label: "obj",
     regular() { return this.label; },
     arrow: () => this.label,
     nested() {
       function inner() { return this.label; }
       return inner();
     },
   };
   const fn = obj.regular;

   obj.regular()                  -> "obj"     implicit
   fn()                           -> "global"  default (plain call)
   obj.arrow()                    -> "global"  lexical: { } of an object
                                               literal is NOT a scope, so
                                               the arrow's outer this is
                                               the top-level script = window
   obj.nested()                   -> "global"  inner() is a PLAIN call ->
                                               default, even inside a method
   obj.regular.call({label:"x"})  -> "x"       explicit

   With "use strict":
   - fn() and obj.nested() -> this is undefined ->
     TypeError: Cannot read properties of undefined (reading 'label')
   - obj.arrow() unchanged: strict only changes default binding INSIDE
     functions; top-level script this is still window
   - Line 2 throws first and stops the script (unless wrapped in try)

   WATCH OUT
   - The CALL-SITE decides this, not where the function is written.
   - It's not "called globally" — it's "called with no object before
     the dot".
   - `let label` instead of `var` -> window.label doesn't exist ->
     the arrow line prints undefined.
   ============================================================ */

console.log("--- Q2 (Node version: global set explicitly) ---");
globalThis.label = "global";
const obj2 = {
    label: "obj",
    regular() {
        return this.label;
    },
    nested() {
        function inner() {
            return this.label;
        }
        return inner();
    },
};
const fn2 = obj2.regular;
console.log(obj2.regular()); // obj
console.log(fn2()); // global
console.log(obj2.nested()); // global  <- the trap
console.log(obj2.regular.call({ label: "x" })); // x
delete globalThis.label;

/* ============================================================
   Q2b. Fix nested() so it returns "obj" — 3 ways   (score 6/10)

   All of them FORWARD nested's this. They work only because nested
   itself was called as obj.nested().

   WATCH OUT
   - inner.call(obj) works but HARDCODES obj. Use inner.call(this).
   - obj.nested.inner() is WRONG twice: inner is a LOCAL VARIABLE, not
     a property (TypeError: obj.nested.inner is not a function), and
     implicit binding uses the object right before the dot
     (that would be obj.nested, not obj).
   ============================================================ */

console.log("--- Q2b ---");
const fixes = {
    label: "obj",
    viaCall() {
        // explicit
        function inner() {
            return this.label;
        }
        return inner.call(this);
    },
    viaBind() {
        // hard binding
        const inner = function () {
            return this.label;
        }.bind(this);
        return inner();
    },
    viaArrow() {
        // lexical
        const inner = () => this.label;
        return inner();
    },
    viaSelf() {
        // closure (pre-ES6)
        const self = this;
        function inner() {
            return self.label;
        }
        return inner();
    },
};
console.log(
    fixes.viaCall(),
    fixes.viaBind(),
    fixes.viaArrow(),
    fixes.viaSelf(),
); // obj obj obj obj

/* ============================================================
   Q3. Binding precedence                          (score 6/10)

   Precedence: new > explicit/hard binding > implicit > default.
   Arrows are outside the rules: lexical this, nothing changes it.

   A hard-bound function IGNORES any later call/apply/bind.
   Only new beats it. (Look at myBind: it throws away the `this` it
   receives unless new.target is set.)

   WATCH OUT: I ranked the rules correctly but still said .call()
   changes a bound function. Apply the rule, don't just recite it.
   ============================================================ */

console.log("--- Q3 ---");
function PersonQ3(name) {
    this.name = name;
}
const objQ3 = { name: "obj" };
const BoundQ3 = PersonQ3.bind(objQ3);

BoundQ3.call({ name: "y" }, "A"); // { name: "y" } ignored, "A" still passed
console.log(objQ3.name); // A

const pQ3 = new BoundQ3("B"); // new beats bind
console.log(pQ3.name, objQ3.name); // B A

/* ============================================================
   Q3b. Binding a bound function again             (score 5/10)

   Bound2("C") calls Bound.apply({ name: "z" }, ["C"]).
   Bound ignores that this and calls PersonQ3.apply(objQ3, ["C"]).
   The FIRST bind wins. { name: "z" } is never touched.
   Each bind adds a wrapper; only the INNERMOST thisArg reaches the
   original function.

   WATCH OUT: I got "C" right but explained it as "bound to z then
   changed to C". Right output + wrong reason = weak answer.
   ============================================================ */

console.log("--- Q3b ---");
const zObj = { name: "z" };
const Bound2 = BoundQ3.bind(zObj);
Bound2("C");
console.log(objQ3.name, zObj.name); // C z

/* ============================================================
   Q4. Losing this in callbacks (implicit loss)    (score 4/10)
   (non-strict script in the BROWSER)

   const counter = {
     count: 0,
     inc() { this.count++; console.log(this.count); },
   };
   setTimeout(counter.inc, 0);                     // A
   [1, 2].forEach(counter.inc);                    // B
   button.addEventListener("click", counter.inc);  // C

   A  this = window  -> prints NaN       default (implicit loss)
   B  this = window  -> prints NaN, NaN  default (implicit loss)
   C  this = button  -> prints NaN       the DOM sets this = currentTarget
   Real order: B (sync) first, then A (after the stack empties), C on click.

   Fixes:
   A  setTimeout(() => counter.inc(), 0)            // calls it as a method
   B  [1, 2].forEach(counter.inc, counter)          // forEach's thisArg
   C  button.addEventListener("click", counter.inc.bind(counter))

   WATCH OUT
   - undefined++ is NaN, not 1. Trace the value, don't assume.
   - Event listener this is the ELEMENT, not window.
   - The arrow fix works because it calls counter.inc() (implicit
     binding), NOT because of the arrow's lexical this.
   - bind returns a NEW function: removeEventListener needs the same
     reference, so save the bound function in a variable.
   ============================================================ */

console.log("--- Q4 (Node: forEach with thisArg) ---");
const counter = {
    count: 0,
    inc() {
        this.count++;
        return this.count;
    },
};
console.log([1, 2].map(counter.inc, counter)); // [ 1, 2 ]  (map/forEach take thisArg)

/* ============================================================
   Q4b. React class handler: onClick={this.handleClick}  (score 4/10)

   class Counter extends React.Component {
     state = { count: 0 };
     handleClick() { this.setState({ count: this.state.count + 1 }); }
     render() { return <button onClick={this.handleClick}>+</button>; }
   }

   React stores the function and later calls it as a plain function.
   Class bodies are ALWAYS strict, so this = undefined ->
   TypeError: Cannot read properties of undefined (reading 'setState')

   Fix 1 (constructor):  this.handleClick = this.handleClick.bind(this);
     -> method stays on the prototype; a bound copy is added as an OWN
        property on each instance (shadows the prototype one)
   Fix 2 (class field):  handleClick = () => { ... };
     -> no prototype method at all; per-instance arrow with lexical this
        (subclass can't call super.handleClick(); can't spy on prototype)
   Avoid: onClick={() => this.handleClick()} -> new function every render,
     can break React.memo children.

   WATCH OUT: name the error type, and say WHY undefined (strict).
   ============================================================ */

console.log("--- Q4b (Node: same bug without React) ---");
class Clicker {
    count = 0;
    handleClick() {
        return ++this.count;
    }
    arrowClick = () => ++this.count;
}
const clicker = new Clicker();
const lostClick = clicker.handleClick;
try {
    lostClick();
} catch (err) {
    console.log(err.name); // TypeError (class body is strict)
}
const keptClick = clicker.arrowClick;
console.log(keptClick()); // 1 (class field arrow keeps this)

/* ============================================================
   Q5. What does `new` do?                         (score 7/10)

   1. Creates a brand-new empty object.
   2. Sets its [[Prototype]] to Ctor.prototype.
   3. Calls Ctor with this = that object and the given arguments.
   4. If Ctor returns an OBJECT (incl. arrays/functions), that is the
      result and the created object is discarded. A primitive return
      is ignored -> the created object is returned.

   WATCH OUT
   - Say "linked to Person.prototype", not "the prototype of Person"
     (that sounds like Function.prototype).
   - A returned object does NOT become `this`. Inside the function,
     this is still the new object; the returned one replaces the
     RESULT of new (and isn't instanceof the constructor).
   ============================================================ */

console.log("--- Q5 ---");
function RetObj() {
    this.a = 1;
    return { x: 1 };
}
function RetPrim() {
    this.b = 1;
    return 5;
}
console.log(new RetObj(), new RetObj() instanceof RetObj); // { x: 1 } false
console.log(new RetPrim()); // RetPrim { b: 1 }

/* ============================================================
   Q5b. Implement myNew(Ctor, ...args)        (score 7/10, with hints)

   WATCH OUT
   - First answer was "I don't know" even though I had just listed the
     4 steps. Turn the steps into lines of code out loud.
   - Ctor.apply(obj, ...args) is WRONG: apply wants ONE array.
     TypeError: CreateListFromArrayLike called on non-object.
     Apply = Array, Call = Comma-separated.
   - `result instanceof Object` almost works, but fails for
     Object.create(null) objects and other realms. Use typeof.
   ============================================================ */

console.log("--- Q5b: myNew ---");
function myNew(Ctor, ...args) {
    const obj = Object.create(Ctor.prototype); // steps 1 + 2
    const result = Ctor.apply(obj, args); // step 3
    const isObject =
        (typeof result === "object" && result !== null) ||
        typeof result === "function";
    return isObject ? result : obj; // step 4
}
function User(name) {
    this.name = name;
}
User.prototype.greet = function () {
    return "Hi " + this.name;
};
const u = myNew(User, "Abdo");
console.log(u.greet(), u instanceof User); // Hi Abdo true

/* ============================================================
   Q6. Shared data on the prototype               (score 7/10)

   a.tricks.push("sit") READS the shared array from the prototype and
   MUTATES it -> no assignment -> no shadowing -> b sees it too.
   a.sound = "grr" is an ASSIGNMENT -> creates an own property on a
   that SHADOWS Dog.prototype.sound. The prototype stays "woof".

   Fix: per-instance data in the constructor (this.tricks = []) or a
   class field. Rule: METHODS on the prototype, DATA on the instance.

   WATCH OUT: I said "I don't know" for the fix. Reason it out:
   "one array for all -> I need one per dog -> what runs once per dog?
   the constructor."
   ============================================================ */

console.log("--- Q6 ---");
function DogQ6(name) {
    this.name = name;
}
DogQ6.prototype.sound = "woof";
DogQ6.prototype.tricks = [];
const a6 = new DogQ6("a");
const b6 = new DogQ6("b");
a6.tricks.push("sit");
a6.sound = "grr";
console.log(b6.tricks); // [ 'sit' ]
console.log(b6.sound); // woof
console.log(a6.hasOwnProperty("sound")); // true
console.log(a6.hasOwnProperty("tricks")); // false

function FixedDog(name) {
    this.name = name;
    this.tricks = []; // own array per dog
}
const f1 = new FixedDog("a");
const f2 = new FixedDog("b");
f1.tricks.push("sit");
console.log(f2.tricks); // []

/* ============================================================
   Q7. Is class just syntax sugar?            (model answer only)

   Mostly — methods still live on the prototype, instances are still
   linked by [[Prototype]]. But classes add rules:
   1. Must be called with new
      -> TypeError: Class constructor X cannot be invoked without 'new'
   2. Hoisted but in the TDZ (like let) -> ReferenceError before the line
   3. Class body is ALWAYS strict
   4. Methods are non-enumerable (hidden from for...in)
   5. extends links TWO chains (methods AND statics) + super
   6. In a subclass, this is unusable until super() -> ReferenceError
   7. Fields, static, private #fields
   Runnable examples: 11_eleven.js, section 4.
   ============================================================ */

/* ============================================================
   Q8. Rewrite `class Dog extends Animal` with
       constructor functions only                  (score 3/10)

   extends does 3 things:
   1. super(name) = Animal.call(this, name): the parent constructor
      runs on the CHILD's this -> name is an OWN property, NOT inherited
   2. Dog.prototype -> Animal.prototype: methods found through the chain
   3. Dog -> Animal: static methods inherited too

   WATCH OUT
   - My attempt: const Dog = new Animal("dog") -> Dog is an INSTANCE
     (plain object), it has no .prototype ->
     TypeError: Cannot set properties of undefined (setting 'breed')
   - breed on the prototype = the Q6 shared-data bug again.
   - Set Dog.prototype = Object.create(...) BEFORE adding methods,
     or the assignment wipes them.
   ============================================================ */

console.log("--- Q8 ---");
function Animal(name) {
    this.name = name;
}
Animal.prototype.speak = function () {
    return this.name + " makes a sound";
};
function Dog(name, breed) {
    Animal.call(this, name); // 1) = super(name)
    this.breed = breed;
}
Dog.prototype = Object.create(Animal.prototype); // 2) methods chain
Dog.prototype.constructor = Dog;
Dog.prototype.bark = function () {
    return this.name + " barks";
};
Object.setPrototypeOf(Dog, Animal); // 3) statics chain

const rex = new Dog("Rex", "lab");
console.log(rex.speak(), "|", rex.bark()); // Rex makes a sound | Rex barks
console.log(rex instanceof Animal, Object.hasOwn(rex, "name")); // true true

/* ============================================================
   Q8b. What's wrong with these shortcuts?        (score 8/10)

   A) Dog.prototype = Animal.prototype
      SAME object: bark is added to every Animal, fixing .constructor
      breaks Animal's, and new Animal() instanceof Dog becomes true.
   B) Dog.prototype = new Animal()
      Runs the parent constructor during setup: junk instance data
      (name: undefined, or a shared array) lands on Dog.prototype, and
      constructor side effects run for nothing.
   Object.create(Animal.prototype) makes the link WITHOUT running the
   constructor.
   ============================================================ */

console.log("--- Q8b: shortcut A breaks Animal ---");
function AnimalA() {}
function DogA() {}
DogA.prototype = AnimalA.prototype;
DogA.prototype.bark = function () {
    return "woof";
};
console.log(typeof new AnimalA().bark); // function -> every animal can bark
console.log(new AnimalA() instanceof DogA); // true

/* ============================================================
   Q9. prototype vs [[Prototype]]                 (score 9/10)

   f   -> Foo.prototype      -> Object.prototype -> null
   Foo -> Function.prototype -> Object.prototype -> null

   WATCH OUT: f is an instance (object), not a function. Only
   FUNCTIONS have a .prototype property.
   ============================================================ */

console.log("--- Q9 ---");
function Foo() {}
const f = new Foo();
console.log(Object.getPrototypeOf(f) === Foo.prototype); // true
console.log(Object.getPrototypeOf(Foo) === Foo.prototype); // false
console.log(Object.getPrototypeOf(Foo) === Function.prototype); // true
console.log(f.prototype); // undefined
console.log(Object.getPrototypeOf(Foo.prototype) === Object.prototype); // true
console.log(f instanceof Object); // true
console.log(Object.getPrototypeOf(Object.prototype)); // null

/* ============================================================
   Q10. Implement myInstanceof(obj, Ctor)          (score 7/10)

   obj instanceof Ctor walks obj's chain and returns true if any link
   === Ctor.PROTOTYPE (not Ctor itself). Reaching null -> false.

   WATCH OUT
   - My bug: typeof obj !== "object" || typeof obj !== "function"
     is ALWAYS true (nothing is both), so every call returned false.
     "not A and not B" needs && :  !A && !B  ===  !(A || B)
   - Say "finds Ctor.prototype in the chain", not "finds Ctor".
   ============================================================ */

console.log("--- Q10 ---");
function myInstanceof(obj, Ctor) {
    if (typeof Ctor !== "function") {
        throw new TypeError("Right-hand side of 'instanceof' is not callable");
    }
    if (
        obj === null ||
        (typeof obj !== "object" && typeof obj !== "function")
    ) {
        return false; // primitives are never instances
    }
    let proto = Object.getPrototypeOf(obj);
    while (proto !== null) {
        if (proto === Ctor.prototype) return true;
        proto = Object.getPrototypeOf(proto);
    }
    return false;
}
console.log(myInstanceof(rex, Animal)); // true
console.log(myInstanceof(5, Number)); // false
console.log(myInstanceof(Object.create(null), Object)); // false
console.log(myInstanceof(Dog, Function)); // true (functions are objects too)
