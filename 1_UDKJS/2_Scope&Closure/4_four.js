// Run with: node 4_four.js
// Chapter 3 — Function vs. Block Scope (part 2: blocks)

/* ============================================================
   BLOCKS AS SCOPES

   A block is anything between { } : if, for, while, try/catch, or a bare { }.

   `var` IGNORES blocks — it belongs to the nearest FUNCTION (or global) scope.
   `let` and `const` RESPECT blocks — they exist only inside the nearest { }.
   ============================================================ */

function double(n) {
    return n * 2;
}

console.log("--- var ignores the block ---");
var flag = true;
if (flag) {
    var bar = 10;
    bar = double(bar);
    console.log(bar); // 20
}
console.log(bar); // 20 -> still reachable outside the if!

console.log("--- let stays inside the block ---");
if (flag) {
    let baz = 10;
    baz = double(baz);
    console.log(baz); // 20
}
try {
    console.log(baz);
} catch (err) {
    console.log(err.name + ": " + err.message); // ReferenceError: baz is not defined
}

console.log("--- var in a for loop leaks ---");
for (var i = 0; i < 3; i++) {}
console.log(i); // 3 -> `i` pollutes the enclosing scope

console.log("--- let in a for loop does not ---");
for (let k = 0; k < 3; k++) {}
console.log(typeof k); // "undefined"


/* ============================================================
   try/catch
   The `err` variable in catch(err) is block-scoped to the catch block.
   (This was actually block scoping in JS long before ES6!)
   ============================================================ */

console.log("--- catch(err) is block-scoped ---");
try {
    undefined(); // illegal operation to force an exception
} catch (err) {
    console.log(err.name); // TypeError
}
try {
    console.log(err);
} catch (e) {
    console.log(e.name + ": " + e.message); // ReferenceError: err is not defined
}


/* ============================================================
   const
   Also block-scoped like let, but the binding can't be REASSIGNED.
   Note: const doesn't make the VALUE immutable — an object's properties
   can still be changed.
   ============================================================ */

console.log("--- const ---");
if (flag) {
    const PI = 3.14;
    try {
        PI = 3; // reassignment
    } catch (e) {
        console.log(e.name + ": " + e.message); // TypeError: Assignment to constant variable.
    }

    const user = { name: "Abdo" };
    user.name = "Ali"; // allowed: we change a property, not the binding
    console.log(user.name); // Ali
}


/* ============================================================
   GARBAGE COLLECTION

   Memory is freed when nothing references a value anymore.

   function process(data) { ... }
   var someReallyBigData = { ... };
   process(someReallyBigData);

   var btn = document.getElementById("my_button");
   btn.addEventListener("click", function click(evt) {
       console.log("button clicked");
   });

   After process(..) we don't need someReallyBigData any more, so it SHOULD be
   collected. But `click` is a closure over the WHOLE enclosing scope, which
   also contains someReallyBigData. Depending on the engine, the big object may
   be kept in memory as long as the click handler exists — even though
   click never uses it.

   Block scope fixes this — make it clear the data is only needed in one block:

   function process(data) { ... }
   {
       // anything declared inside this block can go away after!
       let someReallyBigData = { ... };
       process(someReallyBigData);
   }
   var btn = document.getElementById("my_button");
   btn.addEventListener("click", function click(evt) {
       console.log("button clicked");
   });

   Now someReallyBigData is NOT in click's scope, so it can be collected.
   (document/btn only exist in the browser, so this part stays as notes.)
   ============================================================ */

console.log("--- Explicit block for short-lived data ---");
function process(data) {
    return data.items.length;
}
{
    let someReallyBigData = { items: new Array(1_000_000).fill(0) };
    console.log("processed", process(someReallyBigData), "items");
} // someReallyBigData is unreachable after this line
console.log(typeof someReallyBigData); // "undefined"


/* ============================================================
   let IN LOOPS
   With `let`, the loop variable is re-bound on EVERY iteration:
   each iteration gets a fresh copy. That's why closures in loops work with
   let (more in 6_six.js).
   ============================================================ */

console.log("--- let rebinds per iteration ---");
var fns = [];
for (let n = 0; n < 3; n++) {
    fns.push(function show() { return n; });
}
console.log(fns.map(function (f) { return f(); })); // [ 0, 1, 2 ]
