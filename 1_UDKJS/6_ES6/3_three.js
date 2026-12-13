// Run with: node 3_three.js
// ES6 part 3 — for...of vs for...in, Symbols, import/export

/* ============================================================
   1. for...of vs for...in

   for...of -> VALUES of an ITERABLE (array, string, Map, Set,
               generator, arguments, NodeList)
   for...in -> KEYS (as STRINGS) of an object, INCLUDING inherited
               enumerable keys from the prototype chain

   WATCH OUT: for...of on a plain object -> TypeError (not iterable).
   Use Object.keys / values / entries(obj) instead.
   WATCH OUT: for...in on an array gives "0","1","2" (strings) and can
   pick up extra props -> don't use it for arrays.
   ============================================================ */

console.log("--- 1. for...of vs for...in ---");
{
    const arr = [10, 20, 30];
    for (const value of arr) console.log(value); // 10, 20, 30 (one per line)
    for (const idx in arr) console.log(idx, typeof idx); // 0 string, 1 string, 2 string

    const obj = { a: 1, b: 2 };
    try {
        for (const x of obj) {}
    } catch (e) {
        console.log(e.name, "-", e.message); // TypeError - obj is not iterable
    }
    for (const [key, val] of Object.entries(obj)) console.log(key, val); // a 1, b 2

    const proto = { inherited: true };
    const child = Object.create(proto);
    child.own = 1;
    const keys = [];
    for (const k in child) keys.push(k);
    console.log(keys, Object.keys(child)); // [ 'own', 'inherited' ] [ 'own' ]
}

/* ============================================================
   2. SYMBOLS   [mostly SKIP: know the 4 facts below]

   1. Symbol() returns a unique PRIMITIVE (typeof 'symbol').
      It is NOT wrapped in an object. `new Symbol()` -> TypeError.
      (old note was wrong here)
   2. Every Symbol() is unique: Symbol('foo') !== Symbol('foo').
      The description is only a label for debugging.
   3. Symbol keys are HIDDEN from for...in, Object.keys and
      JSON.stringify, so they avoid name clashes. They are NOT private:
      Object.getOwnPropertySymbols() still finds them.
      (real private fields = #field in classes)
   4. Well-known symbols change built-in behavior, e.g.
      Symbol.iterator makes an object work with for...of and spread.
   ============================================================ */

console.log("--- 2. symbols ---");
{
    const s1 = Symbol("foo");
    const s2 = Symbol("foo");
    console.log(typeof s1, s1 === s2); // symbol false

    try {
        new Symbol();
    } catch (e) {
        console.log(e.name); // TypeError (Symbol is not a constructor)
    }

    const ID = Symbol("id");
    const user = { name: "abdo", [ID]: 123 };
    console.log(Object.keys(user), JSON.stringify(user)); // [ 'name' ] {"name":"abdo"}
    console.log(user[ID], Object.getOwnPropertySymbols(user)); // 123 [ Symbol(id) ]

    const range = {
        from: 1,
        to: 3,
        *[Symbol.iterator]() {
            for (let i = this.from; i <= this.to; i++) yield i;
        },
    };
    console.log([...range]); // [ 1, 2, 3 ]
}

/* ============================================================
   3. import / export (ES modules)   (not runnable in one file)

   named:   export const bar = 1;      import { bar } from "./m.js";
            export function baz() {}   import { baz as b } from "./m.js";
   default: export default function foo() {}
            import foo from "./m.js";   import anyName from "./m.js";
   all:     import * as mod from "./m.js";  mod.bar, mod.default

   - ONE default per module, MANY named.
   - Named imports must use the EXACT exported name (rename with `as`).
     Only the default import can take any name.
     (old note said named imports take any name -> wrong)
   - Imports are LIVE, READ-ONLY bindings: if the module changes
     `export let count`, importers see the new value.
     Assigning to an import -> TypeError: Assignment to constant variable.
   - `export default <expression>` exports the VALUE at that moment
     (a snapshot), not a live binding.

   ESM vs CommonJS, dynamic import(), tree-shaking -> 6_six.js
   [SKIP] circular module dependencies (stopped at book p. 871).
   ============================================================ */
