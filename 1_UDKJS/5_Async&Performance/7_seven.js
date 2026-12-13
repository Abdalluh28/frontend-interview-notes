// Run with: node 7_seven.js
// Generators (part 2, from javascript.info)

/* ============================================================
   [SKIP FOR NOW] generators are rarely asked in frontend SDE I
   interviews. Revisit in the Modern features topic.
   ============================================================ */


/* ============================================================
   for...of IGNORES the return value

   for...of stops when done is true. The return value comes with
   done: true, so it's never printed.
   ============================================================ */

console.log("--- for...of skips the return value ---");
function* oneTwoThree() {
    yield 1;
    yield 2;
    return 3;
}
console.log([...oneTwoThree()]); // [ 1, 2 ] -> 3 is missing


/* ============================================================
   PING-PONG: next(value)

   Each next(value) (except the first) sends a value IN, which
   becomes the result of the current yield, and gets back the
   value of the NEXT yield.
   ============================================================ */

console.log("--- ping-pong ---");
function* quiz() {
    const ask1 = yield "2 + 2 = ?";
    console.log("got", ask1);
    const ask2 = yield "3 * 3 = ?";
    console.log("got", ask2);
}
const q = quiz();
console.log(q.next().value);  // 2 + 2 = ?
console.log(q.next(4).value); // got 4, then: 3 * 3 = ?
console.log(q.next(9).done);  // got 9, then: true


/* ============================================================
   gen.throw(err): throw an error INTO the generator

   The error is thrown at the paused yield. If the generator doesn't
   catch it, it comes back out of gen.throw() and the generator ends.
   ============================================================ */

console.log("--- gen.throw ---");
function* safe() {
    try {
        yield 1;
    } catch (err) {
        console.log("caught inside:", err.message);
        yield 2;
    }
}
const s = safe();
s.next();
console.log(s.throw(new Error("oops"))); // caught inside: oops, then { value: 2, done: false }
