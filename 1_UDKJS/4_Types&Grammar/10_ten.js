// INTERVIEW QUESTIONS — Types & Coercion (session: Dec 3)
// Layout of every question:
//   1. QUESTION block: the question only. Cover the rest and predict.
//   2. ANSWER block: the results, the explanation and WATCH OUT notes.
// Score = my score in the session.

/* ============================================================
   Q1. == vs ===                                    (score 8/10)

   QUESTION
   What is the difference between == and === in JavaScript?
   - Explain what "coercion" means here.
   - Is there any case where you'd choose == on purpose?
     If so, give the example.
   ============================================================ */

/* ANSWER
   === compares WITHOUT coercion: different types -> false at once.
   == allows coercion when the types differ, using FIXED rules:
   - null and undefined are only == to each other.
   - booleans -> numbers, strings -> numbers (usually both sides
     end up as numbers).
   - objects -> primitives via ToPrimitive (valueOf / toString).
   If the types are already the same, == and === do the SAME thing.
   NaN is not equal to anything, itself included.

   The one intentional ==:  x == null  (true for null AND undefined).

   WATCH OUT
   - "=== checks value and type, == checks only value" is a myth.
     Both compare values; the difference is whether coercion is
     allowed first.
   - Coercion is not "convert one side to suit the other". It
     follows fixed spec rules, mostly toward numbers.
*/

/* ============================================================
   Q1b. Predict the output, with a reason for each   (score 9/10)

   QUESTION
   console.log(null == 0);
   console.log(null == undefined);
   console.log("" == 0);
   console.log("0" == false);
   console.log([] == false);
   ============================================================ */

/* ANSWER
   1. false: null is never converted to 0 for ==
   2. true:  special spec rule, no conversion
   3. true:  Number("") is 0
   4. true:  false -> 0 FIRST, then "0" -> 0
   5. true:  false -> 0 FIRST, then [] -> "" -> 0

   WATCH OUT
   - The BOOLEAN is converted to a number first, before the other side.
   - Give a reason for every line, even the obvious ones
     (I skipped the reason for null == undefined).
   - [] is TRUTHY, yet [] == false is true. That's why you never
     write x == true / x == false.
*/

/* ============================================================
   Q2. The + and - operators                         (score 7/10)

   QUESTION
   Predict each output and give the reason:
   console.log("5" + 2);
   console.log("5" - 2);
   console.log([] + {});
   console.log(1 + true);
   console.log(NaN === NaN);
   console.log(typeof null);
   ============================================================ */

/* ANSWER
   1. "52":  a string is present -> concatenate
   2. 3:     - only does math
   3. "[object Object]": [] -> "" and {} -> "[object Object]",
             a string is present -> concatenate
   4. 2:     no strings -> true becomes 1
   5. false: NaN is never equal to itself
   6. "object": historical bug, can't be fixed

   RULE
   + : ToPrimitive on both sides. If EITHER is a string -> concatenate.
       Otherwise -> numeric addition.
   -, *, /, % : only do math -> both sides become numbers.

   WATCH OUT
   - I said [] + {} is NaN. Wrong: a string is present, so it
     concatenates. My own reason ("{} becomes a string") should have
     told me that. Trace each value.
   - typeof returns a lowercase STRING: "object", not Object.
   - To check for null, just use x === null.
*/

/* ============================================================
   Q2b. More + / math cases                          (score 9/10)

   QUESTION
   Trace each one step by step, then give the result:
   console.log([1, 2] + [3]);
   console.log("3" * "4");
   console.log(1 + null);
   console.log(1 + undefined);
   console.log("a" - 1);
   console.log(true + "1");
   ============================================================ */

/* ANSWER
   1. "1,23":  "1,2" + "3"
   2. 12:      * only does math
   3. 1:       Number(null) is 0
   4. NaN:     Number(undefined) is NaN
   5. NaN:     Number("a") is NaN
   6. "true1": a string is present -> concatenate

   WATCH OUT
   - [1, 2].toString() is "1,2" with NO space. Exact characters count.
   - null -> 0 but undefined -> NaN. Don't mix them up.
*/

/* ============================================================
   Q3. Truthy and falsy                              (score 6/10)

   QUESTION
   Part A: List EVERY falsy value in JavaScript.
   Part B: Predict each output and give the reason:
   console.log(Boolean("0"));
   console.log(Boolean(" "));
   console.log(Boolean([]));
   console.log(!!NaN);
   if (new Boolean(false)) {
     console.log("runs");
   } else {
     console.log("does not run");
   }
   ============================================================ */

/* ANSWER
   Part A — the 8 falsy values:
   false, 0, -0, 0n, "", null, undefined, NaN
   EVERYTHING else is truthy: [], {}, "0", "false", " ", new Boolean(false)

   Part B
   1. true:   non-empty string
   2. true:   a space is a character
   3. true:   arrays are objects
   4. false:  NaN is falsy
   5. "runs": new Boolean(false) is an object, and every object is truthy

   WATCH OUT
   - I listed [] as falsy, then said Boolean([]) is true in the same
     answer. Check an answer against itself before submitting.
   - I forgot 0n (BigInt zero).
   - Boolean(false) (no new) is the primitive false -> falsy.
     new Boolean(false) is a wrapper OBJECT -> truthy. The `new`
     is the whole point.
*/

/* ============================================================
   Q3b. [] == ![] and Boolean() vs new Boolean()     (score 4/10)

   QUESTION
   Trace each one step by step:
   console.log([] == ![]);
   console.log(typeof Boolean(false));
   console.log(typeof new Boolean(false));
   ============================================================ */

/* ANSWER
   1. true:      [] is truthy -> ![] is false -> 0;
                 [] -> "" -> 0; 0 == 0
   2. "boolean": Boolean() without new returns the primitive false
   3. "object":  new Boolean(false) is a wrapper object

   RULE
   Boolean(x) -> primitive boolean.  String(x) -> primitive string.
   Number(x)  -> primitive number.   Add `new` -> a wrapper OBJECT.

   WATCH OUT
   - I said Boolean(false) returns "false" (a string). No: it returns
     the boolean false. Boolean() converts TO boolean, not to string.
   - I said typeof new Boolean(false) is String. It's "object" — the
     exact thing that made it truthy in Q3.
   - typeof is ALWAYS lowercase: "string", never String.
*/

/* ============================================================
   Q4. typeof                                        (score 8/10)

   QUESTION
   Write the exact string typeof returns:
   console.log(typeof Number("5"));
   console.log(typeof new Number(5));
   console.log(typeof String(123));
   console.log(typeof []);
   console.log(typeof function () {});
   console.log(typeof undefined);
   console.log(typeof undeclaredVariable);
   console.log(typeof NaN);
   Bonus: typeof [] doesn't help, so how do you check for an array?
   ============================================================ */

/* ANSWER
   1. "number":    Number() without new returns a primitive
   2. "object":    new creates a wrapper object
   3. "string":    String() without new returns a primitive
   4. "object":    arrays are objects
   5. "function":  functions are objects, but typeof reports "function"
   6. "undefined"
   7. "undefined": typeof is safe on undeclared names (no ReferenceError)
   8. "number":    NaN is a numeric value meaning an invalid result
   Bonus: Array.isArray(value)

   WATCH OUT
   - typeof function () {} is "function", NOT "object". That's what
     makes  typeof cb === "function"  work.
   - typeof on an UNDECLARED variable doesn't throw. That's why old
     code wrote  typeof window !== "undefined".
   - Array.isArray works across iframes, unlike instanceof Array.
*/

/* ============================================================
   Q4b. Number() vs parseInt()                       (score 9/10)

   QUESTION
   Predict each output and give the reason:
   console.log(Number(""));
   console.log(Number("12px"));
   console.log(parseInt("12px"));
   console.log(Number("  42  "));
   console.log(parseInt("abc"));
   console.log(Number([5]));
   Then in one sentence: what's the main difference between
   Number() and parseInt()?
   ============================================================ */

/* ANSWER
   1. 0:   empty string becomes 0
   2. NaN: the whole string must be numeric
   3. 12:  reads leading digits, stops at "p"
   4. 42:  whitespace is trimmed first
   5. NaN: no leading digit
   6. 5:   [5] -> "5" -> 5

   Number() is STRICT: converts the whole value or gives NaN.
   parseInt() is LENIENT: reads digits from the start and stops at
   the first invalid character.

   WATCH OUT
   - Always pass the radix: parseInt(str, 10).
   - parseInt converts its argument to a STRING first:
     parseInt(0.0000005) -> "5e-7" -> 5.
*/

/* ============================================================
   Q5. Relational operators and Object.is           (score 5/10)

   QUESTION
   Predict each output with a reason. Lines 1-3 look contradictory,
   so explain why they aren't.
   console.log(null > 0);
   console.log(null == 0);
   console.log(null >= 0);
   console.log(0 === -0);
   console.log(Object.is(0, -0));
   console.log(Object.is(NaN, NaN));
   ============================================================ */

/* ANSWER
   1. false: null -> 0, and 0 > 0 is false
   2. false: == never converts null to 0
   3. true:  >= means !(null < 0) -> !(0 < 0) -> true
   4. true:  === treats +0 and -0 as equal
   5. false: Object.is tells +0 and -0 apart
   6. true:  Object.is treats NaN as equal to itself

   Why 1-3 aren't contradictory: == and > / >= use DIFFERENT rules.
   - == : null is only equal to undefined, never converted to 0.
   - > / >= : always convert to numbers, so null -> 0.

   Object.is is like ===, except it fixes the 2 odd cases:
   NaN (=== says false) and -0 (=== says equal).

   WATCH OUT
   - I said 0 === -0 is false and Object.is(0, -0) is true. Both
     backwards. There's nothing to convert: both are numbers.
   - I skipped "explain why lines 1-3 aren't contradictory".
*/

/* ============================================================
   Q5b. React state and Object.is                    (score 3/10)

   QUESTION
   React compares old and new state with Object.is to decide whether
   to re-render. What happens in each case, and why?

   const [count, setCount] = useState(0);
   const [user, setUser] = useState({ name: "Ali" });

   // Case A
   setCount(0);

   // Case B
   user.name = "Omar";
   setUser(user);

   // Case C
   setUser({ ...user, name: "Omar" });
   ============================================================ */

/* ANSWER
   For objects, Object.is compares REFERENCES, not contents.

   Case A: Object.is(0, 0) -> true -> no re-render.
   Case B: same reference -> no re-render. The object WAS mutated, but
           the UI still shows "Ali" until something else re-renders.
           Classic stale-UI bug.
   Case C: new object -> different reference -> re-render, UI shows "Omar".

   WATCH OUT
   - I answered "what is the value" instead of "does it re-render".
     Answer the question that was asked.
   - I had B and C backwards. Object.is never looks at properties.
   - Rule: never mutate state; always pass a new object/array.
*/
