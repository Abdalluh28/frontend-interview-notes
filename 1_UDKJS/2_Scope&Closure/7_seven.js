// Run with: node 7_seven.js
// Chapter 5 — Modules (closures in practice)

/* ============================================================
   THE IDEA IN SHORT

   A module is a function that holds "private" variables nobody can reach
   from the outside. It returns an object containing only the functions we
   want others to use (the public API).
   Those returned functions can still see the private variables because of
   closure.
   In other words: hide everything, expose only what's needed.
   ============================================================ */


/* ============================================================
   THE PROBLEM MODULES SOLVE

   Without a module, all your data is exposed — any code can change it.
   ============================================================ */

console.log("--- Without a module: anyone can break the data ---");
var bankBalance = 100;
function deposit(amount) { bankBalance += amount; }
deposit(50);
bankBalance = -999999; // nothing stops this!
console.log(bankBalance); // -999999


/* ============================================================
   STEP BY STEP: BUILDING A MODULE

   Step 1: put the data INSIDE a function -> it becomes private.
   Step 2: put functions that use the data inside the same function.
   Step 3: return an object with only the functions you want to be public.
   Step 4: call the outer function to get that object.

   Because the returned functions were DECLARED inside the outer function,
   they keep a closure over its scope — so they can still use the private
   data, while the outside world can't touch it directly.
   ============================================================ */

console.log("--- With a module: the data is protected ---");
function BankAccount() {
    var balance = 100; // Step 1: private data

    function deposit(amount) { // Step 2: functions that use it
        if (amount > 0) balance += amount;
    }
    function getBalance() {
        return balance;
    }

    return { // Step 3: public API
        deposit: deposit,
        getBalance: getBalance,
    };
}
var account = BankAccount(); // Step 4: create the module instance
account.deposit(50);
console.log(account.getBalance()); // 150
console.log(account.balance);      // undefined -> private, can't be read
account.balance = -999999;         // only adds a NEW property to the object...
console.log(account.getBalance()); // 150 -> ...the real balance is safe


/* ============================================================
   REVEALING MODULE PATTERN (the book's example)

   Two requirements for something to be a module:
   1. There must be an outer enclosing function, and it must be CALLED
      at least once (each call creates a new module instance).
   2. It must return at least one inner function, so that function has
      a closure over the private scope and can read/change its state.

   Returning an object with only data (no functions) is NOT really a module.
   ============================================================ */

console.log("--- CoolModule ---");
function CoolModule() {
    var something = "cool";     // private
    var another = [1, 2, 3];    // private

    function doSomething() {
        console.log(something);
    }
    function doAnother() {
        console.log(another.join(" ! "));
    }

    return {                    // "reveal" only these two
        doSomething,            // shorthand for doSomething: doSomething
        doAnother,
    };
}
var foo = CoolModule();
foo.doSomething();          // cool
foo.doAnother();            // 1 ! 2 ! 3
console.log(foo.something); // undefined

/* Every call creates a SEPARATE instance with its own private data: */
var foo2 = CoolModule();
console.log(foo === foo2); // false


/* ============================================================
   SINGLETON MODULE (IIFE variation)

   When you only need ONE instance, turn the outer function into an IIFE:
   it runs immediately and its result is stored right away.
   No need to call CoolModule() manually.
   ============================================================ */

console.log("--- Singleton ---");
var single = (function CoolModule() {
    var something = "cool";
    var another = [1, 2, 3];

    function doSomething() {
        console.log(something);
    }
    function doAnother() {
        console.log(another.join(" ! "));
    }

    return {
        doSomething,
        doAnother,
    };
})();
single.doSomething(); // cool
single.doAnother();   // 1 ! 2 ! 3


/* ============================================================
   MODULES CAN TAKE PARAMETERS
   ============================================================ */

console.log("--- Module with parameters ---");
function Greeter(name) {
    function hello() {
        console.log("Hello, " + name);
    }
    return { hello };
}
Greeter("Abdo").hello(); // Hello, Abdo
Greeter("Sara").hello(); // Hello, Sara


/* ============================================================
   KEEP A REFERENCE TO THE PUBLIC API
   Naming the returned object lets the module change its own API later.
   ============================================================ */

console.log("--- Modifying the public API from inside ---");
var idModule = (function IdModule(id) {
    function change() {
        publicAPI.identify = identify2; // swap the public method
    }
    function identify1() {
        console.log(id);
    }
    function identify2() {
        console.log(id.toUpperCase());
    }
    var publicAPI = {
        change: change,
        identify: identify1,
    };
    return publicAPI;
})("foo module");
idModule.identify(); // foo module
idModule.change();
idModule.identify(); // FOO MODULE


/* ============================================================
   MODERN ES MODULES (import / export)

   Today we usually write each module in its own file:

   // counter.js
   let count = 0;                       // private to this file
   export function increment() { count++; }
   export function getCount() { return count; }

   // main.js
   import { increment, getCount } from "./counter.js";
   increment();
   console.log(getCount()); // 1

   Same idea as the pattern above: the file is the scope, and `export`
   is the public API. ES modules are singletons (the file runs only once)
   and are always in strict mode.
   ============================================================ */