// Run with: node 8_eight.js
// Appendix A — Dynamic Scope (and how `this` compares)

/* ============================================================
   LEXICAL vs DYNAMIC SCOPE

   - Lexical scope : decided by WHERE a function is WRITTEN (write-time).
   - Dynamic scope : decided by WHERE a function is CALLED FROM (run-time),
                     i.e. it follows the call stack, not the code nesting.

   function foo() {
       console.log(a);
   }
   function bar() {
       var a = 3;
       foo();
   }
   var a = 2;
   bar();

   - With DYNAMIC scope this would print 3: foo is called from bar,
     so it would look for `a` in bar first.
   - JavaScript uses LEXICAL scope, so it prints 2: foo is written in the
     global scope, so it looks for `a` there.

   JavaScript does not have dynamic scope. It has lexical scope. Plain and simple.
   ============================================================ */

console.log("--- JavaScript uses lexical scope ---");
(function demo() {
    function foo() {
        console.log(a); // looks where foo was WRITTEN -> the demo scope
    }
    function bar() {
        var a = 3;
        foo();
    }
    var a = 2;
    bar(); // 2 (would be 3 in a dynamically scoped language)
})();


/* ============================================================
   `this` IS KIND OF LIKE DYNAMIC SCOPE

   Variables are looked up lexically, but the value of `this` depends on
   HOW a function is CALLED (run-time) — similar in spirit to dynamic scope.
   ============================================================ */

console.log("--- `this` depends on the call site ---");
function sayName() {
    return this.name;
}
var user1 = { name: "Abdo", sayName: sayName };
var user2 = { name: "Sara", sayName: sayName };
console.log(user1.sayName()); // Abdo -> same function...
console.log(user2.sayName()); // Sara -> ...different `this` depending on the call
console.log(sayName.call({ name: "Explicit" })); // Explicit


/* ============================================================
   ARROW FUNCTIONS: LEXICAL `this`

   Arrow functions don't have their own `this`. They take `this` from the
   enclosing scope where they're WRITTEN — lexical, like normal variables.
   ============================================================ */

console.log("--- Normal function vs arrow function ---");
var timerObj = {
    name: "timer",
    normal: function () {
        return [1].map(function () {
            return this && this.name; // own `this` -> undefined/global, not timerObj
        })[0];
    },
    arrow: function () {
        return [1].map(() => this.name)[0]; // `this` taken from `arrow`'s scope
    },
};
console.log(timerObj.normal()); // undefined
console.log(timerObj.arrow());  // timer


/* ============================================================
   SUMMARY
   - Lexical scope : write-time, where the function is DECLARED.
   - Dynamic scope : run-time, where the function is CALLED from.
   - JS variables are lexical; `this` is decided at the call site
     (except in arrow functions, where `this` is lexical too).
   ============================================================ */
