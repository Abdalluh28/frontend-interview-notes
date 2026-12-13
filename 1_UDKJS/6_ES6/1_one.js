// Run with: node 1_one.js
// ES6 part 1 — let / var / const, spread & rest
// (Original notes are in git: "review async" commit)

/* ============================================================
   1. var vs let vs const — HOISTING & TDZ

   var   -> FUNCTION scoped. Hoisted AND initialized to undefined,
            so reading it before the line gives undefined.
   let   -> BLOCK scoped. Hoisted but NOT initialized. From the start
   const    of the block to the declaration line = TEMPORAL DEAD ZONE.
            Reading it there -> ReferenceError.

   WATCH OUT: "let is not hoisted" is WRONG. It IS hoisted, that's
   why the TDZ exists (see the shadowing example below).
   ============================================================ */

console.log("--- 1. hoisting & TDZ ---");
console.log(v); // undefined
var v = 1;

try {
    console.log(l);
} catch (e) {
    console.log(e.name, "-", e.message); // ReferenceError - Cannot access 'l' before initialization
}
let l = 1;

{
    const x = "outer";
    {
        // if inner x were NOT hoisted, this would print "outer"
        try {
            console.log(x);
        } catch (e) {
            console.log(e.name); // ReferenceError -> the inner x is hoisted, in TDZ
        }
        const x = "inner";
    }
}

/* ============================================================
   2. let IN A LOOP: a new binding per iteration

   let -> each iteration gets its OWN i, so each closure sees its own value.
   var -> ONE i shared by all closures; after the loop it is 5.
   ============================================================ */

console.log("--- 2. let in a loop ---");
{
    const funcs = [];
    for (let i = 0; i < 5; i++) funcs.push(() => i);
    console.log(funcs[3]()); // 3
}
{
    const funcs = [];
    for (var j = 0; j < 5; j++) funcs.push(() => j);
    console.log(funcs[3]()); // 5
}

/* ============================================================
   3. const

   - must be initialized: `const a;` -> SyntaxError
   - can't be REASSIGNED -> TypeError: Assignment to constant variable.
   - const holds a REFERENCE for objects/arrays: the object itself
     can still be mutated. const != immutable. (Object.freeze for that,
     and freeze is SHALLOW.)

   [SKIP] old note "const arrays aren't GC'd until the scope ends":
   true for ANY variable that holds a reference, not special to const.
   ============================================================ */

console.log("--- 3. const ---");
{
    const a = 1;
    try {
        a = 2;
    } catch (e) {
        console.log(e.name, "-", e.message); // TypeError - Assignment to constant variable.
    }

    const arr = [1, 2, 3];
    arr.push(4);
    console.log(arr); // [ 1, 2, 3, 4 ]

    const frozen = Object.freeze({ n: 1, inner: { n: 1 } });
    frozen.n = 99;       // ignored silently (TypeError in strict mode / ESM)
    frozen.inner.n = 99; // works: freeze is shallow
    console.log(frozen); // { n: 1, inner: { n: 99 } }
}

/* ============================================================
   4. SPREAD (...) — expands an iterable / object

   - in calls:   add(...[1, 2, 3])  (pre-ES6: add.apply(null, [1, 2, 3]))
   - in arrays:  [...a, ...b]        (needs an ITERABLE)
   - in objects: { ...a, ...b }      (copies OWN ENUMERABLE props,
                                     later keys WIN)

   WATCH OUT: spread is a SHALLOW copy. Nested objects are shared.
   (deep copy -> structuredClone, see 6_six.js)
   WATCH OUT: [...obj] on a plain object -> TypeError (not iterable),
   but { ...arr } works: { '0': 1, '1': 2 }.
   ============================================================ */

console.log("--- 4. spread ---");
{
    const add = (a, b, c) => a + b + c;
    console.log(add(...[1, 2, 3])); // 6

    const user = { name: "abdo", address: { city: "Cairo" } };
    const copy = { ...user, name: "ali" }; // later key wins
    copy.address.city = "Giza";
    console.log(user.address.city); // Giza  -> shallow copy, address is shared
    console.log(copy.name, user.name); // ali abdo

    console.log({ ...[1, 2] }); // { '0': 1, '1': 2 }
    try {
        [...{ a: 1 }];
    } catch (e) {
        console.log(e.name); // TypeError (object is not iterable)
    }
    console.log([..."hi"]); // [ 'h', 'i' ]  strings are iterable
}

/* ============================================================
   5. REST (...) — gathers the rest into an ARRAY

   function foo(a, b, ...c)   -> c is a real array (unlike `arguments`)
   const [first, ...others] = arr
   const { id, ...rest } = obj  -> remove a key without mutating

   WATCH OUT: rest must be LAST -> (...a, b) is a SyntaxError.
   ============================================================ */

console.log("--- 5. rest ---");
{
    function foo(a, b, ...c) {
        console.log(a, b, c, Array.isArray(c));
    }
    foo(1, 2, 3, 4, 5); // 1 2 [ 3, 4, 5 ] true

    const { password, ...safeUser } = { id: 1, name: "abdo", password: "x" };
    console.log(safeUser); // { id: 1, name: 'abdo' }
}
