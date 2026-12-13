// Run with: node 5_five.js
// Strings (notes from javascript.info)

/* ============================================================
   1. BASICS

   - quotes '' "" or backticks `` (backticks: ${} and multi-line)
   - str.length is a PROPERTY, not a method: str.length() -> TypeError
   - strings are IMMUTABLE: str[0] = "X" does nothing (TypeError in
     strict mode). Every method returns a NEW string.
   - str.at(-1) -> last char; str[-1] -> undefined
   ============================================================ */

console.log("--- 1. basics ---");
{
    const str = "abdo";
    console.log(str.length); // 4
    try {
        str.length();
    } catch (e) {
        console.log(e.name); // TypeError (str.length is not a function)
    }

    let s = "abdo";
    s[0] = "X"; // ignored (non-strict file)
    console.log(s); // abdo
    console.log(s[0].toUpperCase() + s.slice(1)); // Abdo  -> build a NEW string

    console.log(s.at(-1), s[-1]); // o undefined
}

/* ============================================================
   2. SEARCHING

   indexOf(sub, from) / lastIndexOf -> index or -1
   includes / startsWith / endsWith -> boolean

   WATCH OUT: if (str.indexOf("a")) is a bug: index 0 is falsy.
   Use includes, or indexOf(...) !== -1.
   ============================================================ */

console.log("--- 2. searching ---");
{
    const str = "abdo";
    console.log(str.indexOf("a"), str.indexOf("z")); // 0 -1
    console.log(str.indexOf("a") ? "found" : "not found"); // not found  <- the bug
    console.log(str.includes("a"), str.startsWith("ab"), str.endsWith("do")); // true true true
}

/* ============================================================
   3. SUBSTRINGS

   slice(start, end)     -> end NOT included, negatives count from end
   substring(start, end) -> if start > end it SWAPS them;
                            negatives are treated as 0
                            (old note said "not allowed": they're allowed, become 0)
   Interview answer: use slice.
   [SKIP] substr(start, length): deprecated (legacy), don't use.
   ============================================================ */

console.log("--- 3. substrings ---");
{
    const str = "stringify";
    console.log(str.slice(0, 5), str.slice(-3));          // strin ify
    console.log(str.substring(5, 0), str.slice(5, 0));    // strin (then an empty string) -> slice doesn't swap
    console.log(str.substring(-3, 2));                    // st  -> -3 becomes 0
}

/* ============================================================
   4. COMPARING

   Strings compare char by char by UTF-16 code: ALL uppercase letters
   come BEFORE lowercase ("Z" < "a"). Case-sensitive.
   a.localeCompare(b) -> NEGATIVE / 0 / POSITIVE (the spec doesn't
   promise exactly -1/1, so check < 0, not === -1).
   [SKIP] codePointAt / charCodeAt / fromCodePoint details
   ============================================================ */

console.log("--- 4. comparing ---");
{
    console.log("Z" < "a", "a" > "Z"); // true true
    console.log("apple" < "banana", "2" > "12"); // true true  -> "2" > "1" char by char
    console.log("a".localeCompare("b") < 0); // true
}

/* ============================================================
   5. COMMON EXTRAS (often used in coding rounds)

   split / join, trim, padStart, repeat, replaceAll
   reverse a string: [...str].reverse().join("")
   ============================================================ */

console.log("--- 5. extras ---");
{
    console.log("a,b,,c".split(","));        // [ 'a', 'b', '', 'c' ]
    console.log("  hi  ".trim() + "|");      // hi|
    console.log("5".padStart(3, "0"));       // 005
    console.log("ab".repeat(3));             // ababab
    console.log("a-b-c".replace("-", "+"), "a-b-c".replaceAll("-", "+")); // a+b-c a+b+c
    console.log([..."abdo"].reverse().join("")); // odba
}
