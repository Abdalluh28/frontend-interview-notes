// Run with: node 5_five.js
// Chapter 4 — Generators (part 1)

/* ============================================================
   [SKIP FOR NOW] generators are rarely asked in frontend SDE I
   interviews. Only know the 3 lines below. Revisit in the Modern
   features topic.

   - function* returns a generator OBJECT, it doesn't run the body
   - yield PAUSES it
   - next() resumes it and returns { value, done }
   ============================================================ */


/* ============================================================
   PAUSE AND RESUME

   Normal functions run to completion. A generator can pause at
   yield and let other code run, then continue where it stopped.
   ============================================================ */

console.log("--- pause and resume ---");
let x = 0;
function* foo() {
    x++;
    yield x;
    console.log("x inside foo:", x);
}
function bar() {
    x++;
}

const gen = foo();             // nothing runs yet
console.log(gen.next());       // { value: 1, done: false } -> paused at yield
bar();                         // runs while foo is paused
console.log(gen.next());       // x inside foo: 2, then { value: undefined, done: true }

/*
   function *foo(), function* foo(), function*foo() are all valid.
   Every call creates a NEW generator with its own state.
*/


/* ============================================================
   PASSING VALUES IN: next(value) replaces the paused yield

   The FIRST next() only starts the generator. Its argument is ignored,
   because there is no paused yield yet.
   ============================================================ */

console.log("--- next(value) ---");
function* multiply(a) {
    const b = yield;   // pauses here, b = the value of the next next()
    return a * b;
}
const it = multiply(2);
it.next();               // starts, pauses at yield
console.log(it.next(3)); // { value: 6, done: true }


/* ============================================================
   GENERATORS AS PRODUCERS (iterators)

   A producer makes a sequence of values on demand, remembering its
   state between calls. Example: next = 3 * previous + 6.
   A generator is iterable, so it works with for...of.

   WATCH OUT: iterate something(), not something. The function itself
   isn't iterable; calling it returns the iterator.
   ============================================================ */

console.log("--- producer ---");
function* something() {
    let nextVal;
    while (true) {
        nextVal = nextVal === undefined ? 1 : 3 * nextVal + 6;
        yield nextVal;
    }
}

const values = [];
for (const v of something()) {
    if (v > 500) break; // the loop must stop an infinite generator
    values.push(v);
}
console.log(values); // [ 1, 9, 33, 105, 321 ]
