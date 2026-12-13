// 19_TS 4 — Generics, constraints, defaults, conditional types, infer
// Check: `npx tsc -b` in 19_TS. Lines marked @ts-expect-error MUST error.
// Docs: https://www.typescriptlang.org/docs/handbook/2/generics.html | https://www.typescriptlang.org/docs/handbook/2/conditional-types.html
// (rewritten from src/notes/_original/1_one.ts and 3_three.ts)

/* ============================================================
   WHY GENERICS

   Without generics you choose between:
   - a specific type (only works for numbers), or
   - any (works for everything, but you lose the type of what comes out)
   A GENERIC is a type PARAMETER: "whatever type comes in, the same type
   goes out". The caller's type flows through the function.

       function identity<T>(value: T): T { return value; }
       identity(5)        // T = number (inferred)
       identity<string>("5")  // or explicit

   Think of <T> as a function argument, but for types.
   ============================================================ */

export function identity<T>(value: T): T {
  return value;
}
export const num = identity(5);          // number
export const str = identity("abdo");     // "abdo" (const-like literal)

export function first<T>(items: T[]): T | undefined {
  return items[0];
}
export const firstName = first(["Ali", "Sara"]); // string | undefined

// arrow functions in .tsx files need <T,> (the comma stops JSX parsing)
export const last = <T,>(items: T[]): T | undefined => items[items.length - 1];

// several type parameters
export function merge<T extends object, U extends object>(a: T, b: U): T & U {
  return { ...a, ...b };
}
export const merged = merge({ id: 1 }, { name: "Abdo" }); // { id: number } & { name: string }


/* ============================================================
   CONSTRAINTS — `extends` = "T must have AT LEAST this shape"
   Inside the function you can only use what the constraint guarantees.
   ============================================================ */

export function printLength<T extends { length: number }>(value: T) {
  return value.length; // allowed: every T has length
}
printLength("abdo");    // string has length
printLength([1, 2, 3]); // arrays too
// @ts-expect-error — number has no 'length' property
printLength(2);

export function byId<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id); // any object with an id; full type returned
}
export const product = byId([{ id: 1, name: "Mango", price: 60 }], 1); // keeps name & price

// K extends keyof T — only real keys (3_three.ts)
export function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}
export const names = pluck([{ id: 1, name: "Ali" }], "name"); // string[]


/* ============================================================
   GENERIC TYPES, INTERFACES & DEFAULTS
   ============================================================ */

export type ApiResponse<T> = {
  data: T;
  error: string | null;
};
export type Paginated<T, Meta = { page: number; total: number }> = { items: T[]; meta: Meta }; // default type

export type Product = { id: number; name: string };
export const res: ApiResponse<Product[]> = { data: [{ id: 1, name: "Mango" }], error: null };
export const page: Paginated<Product> = { items: [], meta: { page: 1, total: 0 } };

// built-in generics you already use: Array<T>, Promise<T>, Record<K, V>, Map<K, V>,
// useState<T>(), useRef<T>(), React.ComponentProps<"button">
export async function fetchJson<T>(url: string): Promise<T> {
  const r = await fetch(url);
  return r.json() as Promise<T>; // ⚠ a promise to TS, not a runtime check (6_six.ts)
}


/* ============================================================
   CONDITIONAL TYPES — if/else for types

       T extends U ? X : Y
   "If T is assignable to U, the type is X, otherwise Y."
   ============================================================ */

export type IsString<T> = T extends string ? true : false;
export type A = IsString<"hi">;  // true
export type B = IsString<number>; // false

/* DISTRIBUTIVE: when T is a UNION, the condition runs for EACH member and
   the results are joined again. never disappears from unions. That's how
   the built-in Exclude works:
       type Exclude<T, U> = T extends U ? never : T;
       Exclude<"a" | "b" | "c", "a">  ->  never | "b" | "c"  ->  "b" | "c"
*/
export type MyExclude<T, U> = T extends U ? never : T;
export type WithoutCenter = MyExclude<"top" | "center" | "bottom", "center">; // "top" | "bottom"

export type NonNull<T> = T extends null | undefined ? never : T; // like NonNullable<T>
export type Clean = NonNull<string | null | undefined>;           // string


/* ============================================================
   infer — CAPTURE A TYPE FROM INSIDE ANOTHER TYPE
   Only inside the `extends` part of a conditional type:
   "if T looks like X<something>, call that something U and give it back".
   ============================================================ */

export type ElementType<T> = T extends (infer U)[] ? U : never;
export type E1 = ElementType<string[]>; // string
export type E2 = ElementType<number>;   // never (not an array)

export type Unwrap<T> = T extends Promise<infer V> ? V : T;
export type U1 = Unwrap<Promise<number>>; // number

// how the built-ins work (simplified):
export type MyReturnType<F> = F extends (...args: never[]) => infer R ? R : never;
export type MyParameters<F> = F extends (...args: infer P) => unknown ? P : never;
export type R1 = MyReturnType<() => boolean>;              // boolean
export type P1 = MyParameters<(id: number, name: string) => void>; // [id: number, name: string]


/* ============================================================
   GOTCHAS
   - Generic for nothing: function f<T>(x: T): void — if T is used once,
     you don't need a generic (just use unknown).
   - Explicit type args when inference works = noise: identity<number>(5).
   - Returning `as T` inside a generic function hides real bugs.
   - Conditional types distribute over unions; wrap in [] to stop it:
     [T] extends [string] ? ... : ...
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What are generics and why use them instead of any?
   A: Type parameters that let a function/type work with many types while
      keeping the specific type: the type that goes in comes out. any loses it.

   Q: What does T extends X mean in a generic?
   A: A constraint: T must be assignable to X (have at least that shape), so
      the function can safely use X's properties.

   Q: Explain K extends keyof T.
   A: K must be one of T's keys; then T[K] is the type of that property, so
      functions like getValue(obj, key) are fully typed.

   Q: What is a conditional type?
   A: A type-level if/else: T extends U ? X : Y. With unions it distributes
      over each member (that's how Exclude/Extract work).

   Q: What does infer do?
   A: Inside a conditional type, it captures a part of a type (array
      element, promise value, return type) into a new type variable.
   ============================================================ */
