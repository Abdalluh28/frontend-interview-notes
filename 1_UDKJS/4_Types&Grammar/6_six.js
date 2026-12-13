// Run with: node 6_six.js
// Chapter 4 — Coercion (part 4: == edge cases, < comparison) + Chapter 5 — Grammar (part 1)

/* ============================================================
   == EDGE CASES

   Most "crazy" == results come from the rules in 5_five.js applied
   step by step. Trace them, don't memorize them.
   ============================================================ */


console.log("--- The famous falsy comparisons ---");
console.log("0" == false);   // true  -> "0" == 0 -> 0 == 0
console.log(false == 0);     // true
console.log(false == "");    // true  -> 0 == "" -> 0 == 0
console.log(false == []);    // true  -> 0 == [] -> 0 == "" -> 0 == 0
console.log("" == 0);        // true
console.log("" == []);       // true  -> "" == ""
console.log(0 == []);        // true
console.log(false == {});    // false -> 0 == "[object Object]" -> 0 == NaN

console.log("--- The craziest one ---");
console.log([] == ![]);      // true
/*
   Step by step:
   ![]       -> [] is truthy, so ![] is false
   [] == false -> boolean to number: [] == 0
   [] == 0   -> object to primitive: "" == 0
   "" == 0   -> string to number: 0 == 0 -> true
*/


/* ============================================================
   RULES OF THUMB FOR SAFE ==

   1. If either side can be true or false -> NEVER use ==
   2. If either side can be "", 0 or []    -> avoid ==, use ===
   3. x == null is fine: it means "x is null or undefined"

   Many teams just use === everywhere, and that's a fine default.
   ============================================================ */


/* ============================================================
   RELATIONAL COMPARISON: < > <= >=

   1. ToPrimitive on both operands
   2. If BOTH are strings -> compare them as strings (lexicographic,
      character by character)
   3. Otherwise -> convert both to numbers and compare
   ============================================================ */

console.log("--- < with numbers vs strings ---");
console.log([42] < ["43"]);     // true  -> "42" < "43" (both strings, "2" < "3")
console.log(["42"] < ["043"]);  // false -> "42" < "043": "4" > "0"
console.log("10" < "9");        // true  -> string comparison: "1" < "9"
console.log(10 < "9");          // false -> one number: 10 < 9

/*
   WATCH OUT: comparing number strings (e.g. from inputs) gives wrong
   results. Convert to numbers first.
*/

console.log("--- Objects compare as '[object Object]' ---");
const o1 = { b: 42 };
const o2 = { b: 43 };
console.log(o1 < o2, o1 == o2, o1 > o2);  // false false false
console.log(o1 <= o2, o1 >= o2);          // true true
/*
   "[object Object]" < "[object Object]" is false, so is >.
   <= is computed as "NOT >", so it's true.
   Neither smaller, nor equal, nor bigger — but <= and >= are true.
*/

console.log("--- null vs 0 ---");
console.log(null == 0);   // false -> null is only == to undefined
console.log(null >= 0);   // true  -> relational ops convert null to 0
console.log(undefined >= 0); // false -> undefined -> NaN


/* ============================================================
   GRAMMAR: STATEMENTS vs EXPRESSIONS

   Like English:
   - statement  = a full sentence     -> DOES something
   - expression = a phrase            -> PRODUCES a value
   - operator   = punctuation

   let a = 3 * 6;
     3 * 6  -> expression (value 18)
     the whole line -> a declaration statement

   b = a;
     a      -> expression (value 18)
     b = a  -> assignment expression (its value is 18)
     b = a; -> expression statement

   if (a > 10) {}
     a > 10 is an expression; the whole if is a statement.
   ============================================================ */

console.log("--- Assignment is an expression ---");
let b;
let c;
const result = (b = 5);    // the assignment produces the value 5
console.log(result);       // 5
c = b = 7;                 // chained: c = (b = 7)
console.log(b, c);         // 7 7

/*
   Completion value: every statement has one. That's why typing
   `let a = 42;` in the browser console prints undefined: a declaration
   statement's completion value is undefined.
*/


/* ============================================================
   CURLY BRACES { } — 3 MEANINGS DEPENDING ON CONTEXT

   1. Object literal  : when used where a VALUE is expected
   2. Block           : at the start of a statement
   3. Destructuring   : on the left of =, or in parameters
   ============================================================ */

console.log("--- Labels: { foo: bar() } as a block ---");
/*
   { foo: bar() }  at the START of a statement is a BLOCK containing
   a LABELED statement (label foo), not an object.

   Labels are used with continue / break on loops.
   continue outer -> skip to the NEXT ITERATION of the outer loop
   break outer    -> exit the outer loop completely
*/
const found = [];
outer: for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
        if (j === 1) continue outer; // skip the rest of the inner loop
        found.push(`${i}${j}`);
    }
}
console.log(found); // [ '00', '10', '20' ]


console.log("--- [] + {} vs {} + [] ---");
console.log([] + {});      // [object Object] -> "" + "[object Object]"
console.log(eval("{} + []")); // 0
/*
   {} + [] at the START of a statement: the {} is an EMPTY BLOCK, not an
   object. What's left is +[] -> unary plus -> +"" -> 0.
   Inside an expression, e.g. console.log({} + []), the {} IS an object
   and the result is "[object Object]".
   It's about how {} is parsed, not about the + operator.
*/
console.log({} + []);      // [object Object]

console.log("--- Returning an object from an arrow function ---");
const wrong = () => { name: "Abdo" };     // block + label -> returns undefined
const right = () => ({ name: "Abdo" });   // parentheses make it an expression
console.log(wrong(), right());            // undefined { name: 'Abdo' }
