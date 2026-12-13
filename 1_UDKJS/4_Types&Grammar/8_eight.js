// Run with: node 8_eight.js
// Chapter 5 — Grammar (part 3: switch)

/* ============================================================
   switch

   switch uses STRICT equality (===) to match cases.
   It finds the first matching case, then runs DOWNWARD through the
   following cases until it hits a break (or the end).
   Forgetting break = "fall-through".
   ============================================================ */

console.log("--- switch uses === ---");
function which(value) {
    switch (value) {
        case 1:
            return "number 1";
        case "1":
            return "string 1";
        default:
            return "other";
    }
}
console.log(which(1), "|", which("1")); // number 1 | string 1

console.log("--- Fall-through ---");
function fallThrough(value) {
    const ran = [];
    switch (value) {
        case 1:
            ran.push("case 1");   // no break -> falls into case 2
        case 2:
            ran.push("case 2");
            break;
        case 3:
            ran.push("case 3");
    }
    return ran;
}
console.log(fallThrough(1)); // [ 'case 1', 'case 2' ]
console.log(fallThrough(2)); // [ 'case 2' ]

console.log("--- Intentional fall-through: grouping cases ---");
function dayType(day) {
    switch (day) {
        case "sat":
        case "sun":
            return "weekend";
        default:
            return "weekday";
    }
}
console.log(dayType("sat"), dayType("mon")); // weekend weekday


/* ============================================================
   switch (true): matching with == or other conditions

   Each case is an EXPRESSION, compared with === to the switch value.
   With switch (true), the first case whose expression is === true runs.
   ============================================================ */

console.log("--- switch (true) ---");
function loose(a) {
    switch (true) {
        case a == 1:
            return "== 1";
        case a == 2:
            return "== 2";
        default:
            return "default";
    }
}
console.log(loose("1"), "|", loose(2)); // == 1 | == 2

console.log("--- WATCH OUT: the case must be EXACTLY true ---");
function truthyCase(a) {
    switch (true) {
        case a:            // "1" === true? no -> skipped
            return "matched";
        default:
            return "default";
    }
}
console.log(truthyCase("1"));  // default -> truthy is not enough, === true needed

function truthyFixed(a) {
    switch (true) {
        case !!a:          // force a real boolean
            return "matched";
        default:
            return "default";
    }
}
console.log(truthyFixed("1")); // matched

/*
   Same trap with &&/||: case a && b: returns b (an operand),
   not true. Wrap it: case !!(a && b):
*/


/*
   default doesn't have to be last: it's only TRIED after no case matches,
   but once it runs it falls through like any case.
   Rule: find the starting point -> run downward until break.
*/
