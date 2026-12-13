// 19_TS 2 — Object types, type vs interface, structural typing, index signatures, Record, enums vs unions, functions & overloads
// Check: `npx tsc -b` in 19_TS. Lines marked @ts-expect-error MUST error.
// Docs: https://www.typescriptlang.org/docs/handbook/2/objects.html | https://www.typescriptlang.org/docs/handbook/type-compatibility.html | https://www.typescriptlang.org/docs/handbook/2/functions.html
// (rewritten from src/notes/_original/1_one.ts and 5_five.ts)

/* ============================================================
   OBJECT TYPES
   - `?`  optional property (may be missing; its type includes undefined)
   - `readonly`  can't be reassigned after creation (compile-time only!)
   ============================================================ */

export type User = {
  readonly id: number;
  name: string;
  email?: string;            // optional
};

export const abdo: User = { id: 1, name: "Abdo" }; // email can be omitted
// @ts-expect-error — Cannot assign to 'id' because it is a read-only property
abdo.id = 2;

export function emailDomain(u: User) {
  // @ts-expect-error — 'u.email' is possibly 'undefined'
  u.email.split("@");
  return u.email?.split("@")[1]; // ✅ handle the missing case
}


/* ============================================================
   type vs interface

   Both describe object shapes; for props/objects either works.

   type (alias) can name ANYTHING:
       type ID = string | number;            unions
       type Pair = [number, number];         tuples
       type Handler = (e: Event) => void;    function types
       type Keys = keyof User;               computed/mapped/conditional types
   interface describes OBJECT shapes only (and classes), but:
       - extends other interfaces:  interface Admin extends User { ... }
       - DECLARATION MERGING: two `interface Window {...}` with the same name
         are merged -> used to augment library/global types
       - error messages and performance are slightly better for big hierarchies

   Combining:
       interface B extends A { ... }    errors early if B conflicts with A
       type B = A & { ... }             intersection; conflicts become `never`

   Practical rule: pick one convention per project. Many React codebases use
   `type` for everything; use `interface` when you need merging or class
   `implements` contracts.
   ============================================================ */

export type ID = string | number;                     // only `type` can do this
export type Point = { x: number; y: number };
export interface Animal { name: string }
export interface Dog extends Animal { breed: string } // interface inheritance
export type Cat = Animal & { indoor: boolean };       // intersection

export interface Settings { theme: string }
export interface Settings { language: string }       // MERGED with the one above
export const settings: Settings = { theme: "dark", language: "ar" }; // needs both

// type Point = { z: number };   // ❌ "Duplicate identifier 'Point'": a type alias can't be re-declared (no merging)


/* ============================================================
   STRUCTURAL TYPING ("duck typing")

   TS compares types by their SHAPE, not by their NAME.
   If an object has (at least) the required properties with compatible
   types, it fits — no `implements` or same name needed.
   (Java/C# are NOMINAL: a class must explicitly be that type.)
   ============================================================ */

export type Person = { name: string };
export type Product = { name: string; price: number };

export function greet(p: Person) {
  return `Hi ${p.name}`;
}

export const mango: Product = { name: "Mango", price: 60 };
greet(mango); // ✅ a Product has a name -> it's structurally a Person


/* ============================================================
   EXCESS PROPERTY CHECKS — the one exception

   An OBJECT LITERAL written directly where a type is expected may not have
   extra properties (it's probably a typo). A variable holding the same
   object is fine (structural typing again).
   ============================================================ */

// @ts-expect-error — Object literal may only specify known properties: 'price' doesn't exist in 'Person'
greet({ name: "Mango", price: 60 });

export const fruit = { name: "Mango", price: 60 };
greet(fruit); // ✅ not a fresh literal -> only the shape is checked


/* ============================================================
   INDEX SIGNATURES & Record

   Unknown keys, known value type:
       type Scores = { [studentName: string]: number };
   Fixed set of known keys, same value type -> Record<Keys, Value>:
       Record<"admin" | "user", string[]>
   Record with a union of keys forces you to handle EVERY key: add a new role
   to the union and TS shows an error until you add it to the object.
   Good for: status -> color, role -> permissions, lang -> message.
   ============================================================ */

export type Scores = { [studentName: string]: number };
export const scores: Scores = { ali: 90, sara: 85 };

export type Role = "admin" | "teacher" | "student";
export const permissions: Record<Role, string[]> = {
  admin: ["*"],
  teacher: ["create", "read"],
  student: ["read"],
};

// @ts-expect-error — Property 'student' is missing
export const incomplete: Record<Role, string[]> = { admin: [], teacher: [] };

export type Lang = "Arabic" | "English" | "French";
export const hello: Record<Lang, string> = { Arabic: "مرحبا", English: "Hello", French: "Bonjour" };


/* ============================================================
   ENUMS vs UNION OF LITERALS

   enum Color { Red, Green, Blue }        // Red = 0, Green = 1, Blue = 2
   enum Status { Active = "ACTIVE" }      // string enum
   const enum Size { S, M }               // inlined at compile time

   Enums are one of the few TS features that GENERATE JavaScript (an object
   at runtime). Numeric enums also accept any number (Color = 99 compiles).
   Many teams prefer unions of literals + `as const` objects:
       type Status = "active" | "inactive";
       const STATUS = { Active: "active", Inactive: "inactive" } as const;
   - no runtime code, work with plain strings from APIs, autocomplete works

   This project has "erasableSyntaxOnly": true (Vite's default): it FORBIDS
   enums, namespaces and constructor parameter properties, because they
   can't be removed by simply deleting the types (Node's built-in type
   stripping and fast bundlers rely on that).
   ============================================================ */

// @ts-expect-error — This syntax is not allowed when 'erasableSyntaxOnly' is enabled
export enum Color { Red, Green, Blue }

export const STATUS = { Active: "active", Inactive: "inactive" } as const;
export type Status = (typeof STATUS)[keyof typeof STATUS]; // "active" | "inactive"
export const current: Status = STATUS.Active;


/* ============================================================
   FUNCTIONS

   - annotate parameters; the return type is usually inferred (annotate it
     for exported/public functions or to catch mistakes inside)
   - optional `b?`, default `b = 10`, rest `...nums: number[]`
   - a function TYPE: (a: number, b: number) => number
   - in an object type / interface: method(a: number): void
   ============================================================ */

export function sum(a: number, b = 10, ...rest: number[]): number {
  return a + b + rest.reduce((s, n) => s + n, 0);
}
sum(1);          // 11
sum(1, 2, 3, 4); // 10

export type MathOp = (a: number, b: number) => number;
export const multiply: MathOp = (a, b) => a * b; // parameters typed from MathOp

export interface Calculator {
  name: string;
  add(a: number, b: number): number;
}


/* ============================================================
   FUNCTION OVERLOADS (see also exercises/7_parse)

   When the RETURN type depends on WHICH arguments are passed, declare
   several call signatures + one implementation that covers all of them.
   Callers only see the overloads, not the implementation signature.
   (Often a union/generic is enough; use overloads when it isn't.)
   ============================================================ */

export function parseValue(value: string, type: "number"): number;
export function parseValue(value: string, type: "boolean"): boolean;
export function parseValue(value: string, type: "string"): string;
export function parseValue(value: string, type: "number" | "boolean" | "string") {
  if (type === "number") return Number(value);
  if (type === "boolean") return value === "true";
  return value;
}

export const n: number = parseValue("42", "number");    // number, not a union
export const b: boolean = parseValue("true", "boolean");


/* ============================================================
   GOTCHAS
   - readonly is compile-time only: the object can still be mutated at
     runtime by JS code (Object.freeze for runtime).
   - Optional `email?: string` means string | undefined -> handle undefined.
   - Excess property errors appear only for fresh object literals.
   - Intersections of conflicting types (A & B where both have `id` with
     different types) silently produce never.
   - Numeric enums accept any number; prefer string literals/unions.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: type vs interface?
   A: Both describe object shapes. type can also alias unions, tuples,
      functions and computed types; interface supports declaration merging
      and `extends`. Pick one convention; use interface when merging is needed.

   Q: What is structural typing?
   A: Types are compatible if their shapes match, regardless of their names.
      A Product with a name can be passed where a Person { name } is expected.

   Q: Why does passing { name, price } directly to greet(p: Person) fail?
   A: Excess property checks: fresh object literals can't have unknown
      properties (likely a typo). The same object from a variable is fine.

   Q: When do you use Record?
   A: For objects with a fixed set of keys (a union) and the same value
      type; TS then forces every key to be present.

   Q: Why do many teams avoid enums?
   A: They emit runtime code, numeric enums are loosely typed, and unions of
      string literals (with `as const` objects) are simpler and erasable.

   Q: When do you need function overloads?
   A: When the return type depends on the specific arguments in a way a
      single signature/generic can't express.
   ============================================================ */
