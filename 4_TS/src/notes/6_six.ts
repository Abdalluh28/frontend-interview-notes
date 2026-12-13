// 19_TS 6 — Narrowing, type guards, discriminated unions, exhaustive checks, assertions, validating runtime data
// Check: `npx tsc -b` in 19_TS. Lines marked @ts-expect-error MUST error.
// Docs: https://www.typescriptlang.org/docs/handbook/2/narrowing.html | https://zod.dev
// (rewritten from src/notes/_original/1_one.ts and 4_four.ts)

/* ============================================================
   NARROWING

   A value typed as a union (or unknown) can be several things. TS follows
   your runtime checks (if, switch, return, throw) and NARROWS the type
   inside each branch ("control flow analysis").

   Built-in narrowing checks:
   typeof x === "string"        primitives (string, number, boolean, function, object...)
   x instanceof Date            classes
   "prop" in x                  objects that have a property
   x === null / x !== undefined equality
   if (x)                       truthiness (careful: 0 and "" are falsy!)
   Array.isArray(x)             arrays
   x.kind === "circle"          discriminated unions (below)
   ============================================================ */

export function format(value: string | number | Date | null) {
  if (value === null) return "—";
  if (typeof value === "string") return value.trim();  // string
  if (typeof value === "number") return value.toFixed(2); // number
  return value.toLocaleDateString();                   // only Date is left
}

export type Fish = { swim: () => void };
export type Bird = { fly: () => void };
export function move(animal: Fish | Bird) {
  if ("swim" in animal) animal.swim(); // Fish
  else animal.fly();                   // Bird
}

export function count(value: string | string[]) {
  return Array.isArray(value) ? value.length : value.split(",").length;
}


/* ============================================================
   DISCRIMINATED UNIONS — MAKE IMPOSSIBLE STATES IMPOSSIBLE

   One loose type lets invalid combinations compile:
       type Response = { status: "loading" | "success" | "error"; data?: string; error?: string };
       { status: "success", error: "oops" }   // ✅ compiles, but makes no sense

   A discriminated union = a union of object types that share ONE literal
   field (the discriminant: status, type, kind) with a different value each.
   Checking that field narrows to the exact member.
   ============================================================ */

export type RequestState =
  | { status: "loading" }
  | { status: "success"; data: string[] }
  | { status: "error"; error: string };

// @ts-expect-error — 'error' does not exist in the "success" member
export const invalid: RequestState = { status: "success", error: "oops" };

export function render(state: RequestState) {
  switch (state.status) {
    case "loading":
      return "Loading...";
    case "success":
      return state.data.join(", "); // data exists here
    case "error":
      return `Error: ${state.error}`; // error exists here
  }
}


/* ============================================================
   EXHAUSTIVE CHECKS WITH never

   After every case is handled, the remaining type is never. Assigning it
   to a `never` variable makes TS error the day someone ADDS a new member
   to the union and forgets to handle it.
   ============================================================ */

export type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number }
  | { kind: "rect"; w: number; h: number };

export function assertNever(x: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(x)}`);
}

export function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "square":
      return shape.side ** 2;
    case "rect":
      return shape.w * shape.h;
    default:
      return assertNever(shape); // if a case is missing, shape isn't never -> compile error
  }
}

export function areaMissingCase(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return 1;
    case "square":
      return 2;
    default:
      // @ts-expect-error — Argument of type '{ kind: "rect"; ... }' is not assignable to parameter of type 'never'
      return assertNever(shape);
  }
}


/* ============================================================
   CUSTOM TYPE GUARDS — `value is Type`

   A function returning boolean that TELLS TS what the value is when true.
   Use for checks TS can't understand by itself (several fields, API data).
   ⚠ TS trusts you: a wrong guard = wrong types everywhere.
   ============================================================ */

export type User = { id: number; name: string };

export function isUser(value: unknown): value is User {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value && typeof value.id === "number" &&
    "name" in value && typeof value.name === "string"
  );
}

export function greet(data: unknown) {
  if (isUser(data)) return `Hi ${data.name}`; // data: User
  return "Unknown user";
}

// filter with a guard keeps the narrowed type
export const values: (string | null)[] = ["a", null, "b"];
export const onlyStrings: string[] = values.filter((v): v is string => v !== null);


/* ============================================================
   ASSERTION FUNCTIONS — `asserts value is Type`
   Throw if the check fails; AFTER the call, TS treats the value as narrowed.
   ============================================================ */

export function assertIsDefined<T>(value: T, message = "Value is missing"): asserts value is NonNullable<T> {
  if (value === null || value === undefined) throw new Error(message);
}

export function useElement(id: string) {
  const el = document.getElementById(id); // HTMLElement | null
  assertIsDefined(el, `#${id} not found`);
  return el.getBoundingClientRect(); // el: HTMLElement
}


/* ============================================================
   TYPE ASSERTIONS (`as`) and NON-NULL (`!`)

   `value as Type` tells TS "trust me, I know the type better". It does NOT
   convert or check anything at runtime. If you're wrong, the bug appears
   at runtime with no warning.
   - OK: narrowing to a more specific DOM type you're sure about
       document.getElementById("email") as HTMLInputElement
   - TS refuses assertions between unrelated types:
       "hello" as number  -> error; forcing it needs `as unknown as number`
       (a red flag in code review)
   `x!` removes null/undefined from the type: "I promise it isn't null".
   Prefer narrowing (if / ?. / assertion functions) over `as` and `!`.
   `<Type>value` is the old assertion syntax (doesn't work in .tsx files).
   ============================================================ */

export const input = document.getElementById("email") as HTMLInputElement | null;
// @ts-expect-error — Conversion of type 'string' to type 'number' may be a mistake
export const wrong = "hello" as number;
export const forced = "hello" as unknown as number; // compiles... and is a lie

export const maybeName: string | undefined = Math.random() > 0.5 ? "Abdo" : undefined;
export const len1 = maybeName!.length;   // compiles; crashes when undefined
export const len2 = maybeName?.length ?? 0; // ✅ safe


/* ============================================================
   RUNTIME DATA: API RESPONSES, JSON, localStorage, catch(error)

   Types are erased (1_one.ts). `await res.json()` returns any; writing
   `as User[]` is only a promise. For data you don't control:
   - type it as unknown, then validate:
       custom guards (above), or a schema library — zod is the standard:
         const UserSchema = z.object({ id: z.number(), name: z.string() });
         type User = z.infer<typeof UserSchema>;     // type FROM the schema
         const user = UserSchema.parse(await res.json()); // throws if invalid
   - catch (error) is `unknown` in strict mode: narrow before using it
   ============================================================ */

export function parseStoredUser(raw: string | null): User | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    return isUser(data) ? data : null;
  } catch (error) {
    // error: unknown
    const message = error instanceof Error ? error.message : String(error);
    console.warn("Bad stored user:", message);
    return null;
  }
}


/* ============================================================
   GOTCHAS
   - if (value) drops 0, "" and false too — check `!== undefined` when those
     are valid values.
   - typeof null === "object": check `value !== null` with typeof "object".
   - A type guard that lies (returns true wrongly) breaks type safety silently.
   - Narrowing is lost inside callbacks that run later if the variable can
     change (let); copy it to a const first.
   - Discriminant must be a LITERAL type ("success"), not string.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is narrowing?
   A: TS refining a union/unknown type inside a branch based on runtime
      checks: typeof, instanceof, in, equality, Array.isArray, discriminants.

   Q: What is a discriminated union and why use it?
   A: A union of object types sharing a literal field (status/kind). It
      makes invalid state combinations impossible and narrows automatically
      in switch/if.

   Q: How do you make sure every case of a union is handled?
   A: An exhaustive check: in the default branch pass the value to a function
      taking `never`; a new unhandled member causes a compile error.

   Q: What is a custom type guard?
   A: A function returning `value is Type`; when it returns true, TS narrows
      the argument to that type.

   Q: Type assertion vs type guard?
   A: An assertion (`as`) just tells TS a type without checking anything; a
      guard performs a runtime check and TS narrows based on it.

   Q: How do you safely use data from an API?
   A: Treat it as unknown and validate at runtime (zod schema or guards);
      infer the TS type from the schema.
   ============================================================ */
