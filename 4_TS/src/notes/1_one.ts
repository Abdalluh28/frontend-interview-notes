// 19_TS 1 — What TypeScript is, type erasure, basic types, arrays & tuples, any / unknown / never / void, inference & widening
// Check: `npx tsc -b` in 19_TS (or just look at the editor). Lines marked @ts-expect-error MUST error;
//        if one of them stops erroring, the check fails -> the notes stay correct.
// Docs: https://www.typescriptlang.org/docs/handbook/2/basic-types.html | https://www.typescriptlang.org/docs/handbook/2/everyday-types.html
// (rewritten from src/notes/_original/1_one.ts and 2_two.ts)

/* ============================================================
   WHAT TYPESCRIPT IS

   TypeScript = JavaScript + a TYPE SYSTEM that runs at COMPILE time.
   - you write .ts/.tsx, the compiler (tsc) or a bundler (Vite/esbuild)
     removes the types and outputs plain JavaScript
   - TYPE ERASURE: types do NOT exist at runtime. No type checks happen in
     the browser. A value from an API typed as User can still be anything
     -> validate external data at runtime (zod, type guards — 6_six.ts)
   - TS catches mistakes in the editor/build: typos, wrong arguments,
     missing null checks, impossible states

   Two jobs, two tools in a Vite project:
   - Vite/esbuild: strips types FAST, doesn't check them (the app runs even
     with type errors!)
   - tsc (tsc -b / tsc --noEmit): CHECKS types. Put it in the build script.

   `target` in tsconfig decides which JS version is emitted (ES5, ES2023...);
   `lib` decides which built-in APIs TS knows about (DOM, ES2023...).
   Strict mode: TS 6 turns `strict` ON by default (older versions needed
   "strict": true). Always keep it on: it enables strictNullChecks,
   noImplicitAny and more — most of TS's value.
   ============================================================ */


/* ============================================================
   BASIC TYPES
   string, number, boolean, bigint, symbol, null, undefined
   object types, arrays, tuples, functions, unions...
   ============================================================ */

export let id: number = 5;
// @ts-expect-error — Type 'string' is not assignable to type 'number'
id = "5";

export const big: bigint = 10n;
export const nothing: null = null;
export const notSet: undefined = undefined;


/* ============================================================
   ARRAYS & TUPLES

   Array: any length, every element has the element type.
       number[]   or   Array<number>
       (string | number)[]   -> each element is a string OR a number,
                                any order, any length (NOT a tuple)

   Tuple: FIXED length, each position has its own type.
       [number, string]
   Used for: fixed pairs (coordinates), useState-like returns ([value, setter]).
   ============================================================ */

export const scores: number[] = [1, 2, 3];
export const mixed: (string | number | boolean)[] = [1, "2", true, true, 5]; // array of a union
export const matrix: number[][] = [[1, 2], [3, 4]];

export const pair: [number, string] = [1, "Abdo"];      // tuple
// @ts-expect-error — wrong order: Type 'string' is not assignable to type 'number'
export const wrongOrder: [number, string] = ["Abdo", 1];
// @ts-expect-error — wrong length: Source has 3 element(s) but target allows only 2
export const tooLong: [number, string] = [1, "a", 2];

export const point: readonly [x: number, y: number] = [10, 20]; // labeled + readonly tuple
// @ts-expect-error — Cannot assign to '0' because it is a read-only property
point[0] = 5;

export type Rgb = [red: number, green: number, blue?: number]; // optional element


/* ============================================================
   any vs unknown vs never vs void

   any      "turn type checking OFF". Anything goes in, anything comes out.
            Spreads silently through your code. Avoid; use only when
            migrating JS.
   unknown  "a value whose type I don't know YET". Anything can go IN,
            but you can't USE it until you NARROW it (typeof, instanceof,
            zod...). The safe alternative to any (API data, catch errors,
            JSON.parse results).
   never    "this can never happen / has no value". The empty type:
            - return type of functions that never return (throw, infinite loop)
            - what's left after narrowing every case (exhaustive checks, 6_six.ts)
            - disappears from unions: string | never = string
   void     "the return value doesn't matter / nothing useful is returned".
            Functions without a return statement return void.
   ============================================================ */

export function anyDemo(value: any) {
  value.toUpperCase().foo.bar(); // compiles. Crashes at runtime if value isn't what you think.
}

export function unknownDemo(value: unknown) {
  // @ts-expect-error — 'value' is of type 'unknown'
  value.toUpperCase();

  if (typeof value === "string") {
    return value.toUpperCase(); // narrowed to string -> allowed
  }
  return null;
}

export function fail(message: string): never {
  throw new Error(message); // never returns normally
}

export function log(message: string): void {
  console.log(message); // returns nothing useful
}

export type OnlyString = string | never; // = string


/* ============================================================
   TYPE INFERENCE

   TS infers types from values, so you don't annotate everything:
       let count = 5;            // number
       const user = { id: 1 };   // { id: number }
       const list = [1, "2"];    // (string | number)[]

   Rule of thumb:
   - let inference work for local variables and simple return values
   - WRITE types for function parameters, exported/public APIs (functions,
     hooks, libraries), and when the initial value doesn't tell the whole
     story (useState<User | null>(null), empty arrays)
   ============================================================ */

export let count = 5; // inferred: number
// @ts-expect-error — TS already knows count is a number
count = "five";

export const user = { id: 1, name: "Abdo" }; // { id: number; name: string }
export const list = [1, "2", true];          // (string | number | boolean)[]

export const emptyBad = [];                  // never[] — you can never add anything to it -> give it a type
export const emptyGood: string[] = [];


/* ============================================================
   WIDENING & LITERAL TYPES

   A LITERAL type is one exact value: "admin", 5, true.

       let role = "admin";     // widened to string (it can change later)
       const role = "admin";   // stays "admin"  (a const primitive can't change)

   Objects/arrays are widened even with const, because their properties
   can still change:
       const config = { mode: "dark" };   // { mode: string }
   -> use `as const` or a type annotation to keep literals (3_three.ts).
   ============================================================ */

export let letRole = "admin";            // string
export const constRole = "admin";        // "admin"
export const config = { mode: "dark" };  // { mode: string }

export type Direction = "up" | "down";   // a union of literal types
export const goUp: Direction = "up";
// @ts-expect-error — Type '"left"' is not assignable to type 'Direction'
export const goLeft: Direction = "left";


/* ============================================================
   GOTCHAS
   - App runs with type errors in Vite dev -> run tsc (npm run build / tsc -b).
   - any disables checking everywhere it flows. Use unknown + narrowing.
   - Empty arrays/objects and null initial values need an explicit type.
   - Types are gone at runtime: `if (x is User)` doesn't exist; check fields.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Do TypeScript types exist at runtime?
   A: No. They're erased when compiling to JS. External data must be
      validated at runtime (type guards, zod).

   Q: any vs unknown?
   A: any turns checking off for that value. unknown accepts anything but
      forces you to narrow it before using it — the safe choice.

   Q: When is never used?
   A: For functions that never return (throw), for exhaustive checks after
      narrowing all cases, and it disappears from unions.

   Q: Tuple vs array?
   A: An array has any length with one element type (possibly a union). A
      tuple has a fixed length and a specific type per position.

   Q: Why is `let role = "admin"` typed string but `const role = "admin"`
      typed "admin"?
   A: let can be reassigned, so TS widens it; a const primitive can never
      change, so TS keeps the literal type.
   ============================================================ */
