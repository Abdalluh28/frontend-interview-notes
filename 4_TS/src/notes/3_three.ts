// 19_TS 3 — Type operators: typeof, keyof, indexed access, as const, satisfies, template literal types
// Check: `npx tsc -b` in 19_TS. Lines marked @ts-expect-error MUST error.
// Docs: https://www.typescriptlang.org/docs/handbook/2/types-from-types.html | https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator
// (rewritten from src/notes/_original/2_two.ts, 3_three.ts and 5_five.ts)

/* ============================================================
   TWO WORLDS: VALUES and TYPES

   VALUE level (exists at runtime): const user = {...}, functions, arrays
   TYPE level (compile time only): type User = {...}, interfaces
   Type operators let you build types FROM other types or FROM values,
   so you write the shape once (single source of truth, no duplication).
   ============================================================ */


/* ============================================================
   typeof (type level) — TURN A VALUE INTO A TYPE

   JS typeof runs at runtime and returns a string ("string", "object").
   TS typeof in a TYPE position reads the type of a value at compile time.
   ============================================================ */

export const defaultValues = { email: "", password: "", remember: false };
export type LoginForm = typeof defaultValues; // { email: string; password: string; remember: boolean }

export const form: LoginForm = { email: "a@b.com", password: "123", remember: true };

export function createUser(name: string, age: number) {
  return { id: crypto.randomUUID(), name, age };
}
export type CreatedUser = ReturnType<typeof createUser>; // the return type, without writing it twice


/* ============================================================
   keyof — THE KEYS OF A TYPE, AS A UNION

   keyof works on TYPES only. For a value: keyof typeof value.
   ============================================================ */

export type User = { id: number; name: string; age: number };
export type UserKeys = keyof User; // "id" | "name" | "age"

export const user = { id: 1, name: "Abdo" };
export type UserObjKeys = keyof typeof user; // "id" | "name"   (✅ type, not const)

// keyof in a generic: only real keys allowed, and the return type follows the key
export function getValue<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
export const userName = getValue(user, "name"); // string
// @ts-expect-error — Argument of type '"email"' is not assignable to parameter of type '"id" | "name"'
getValue(user, "email");


/* ============================================================
   INDEXED ACCESS TYPES — T["key"]

   Read the type of a property from another type, so it updates when the
   original changes:
       type UserName = User["name"];         // string
       type IdOrName = User["id" | "name"];  // number | string
   For arrays: T[number] = the type of the elements.
   ============================================================ */

export type UserName = User["name"];
export type Item = { id: number; tags: string[] };
export type Tag = Item["tags"][number]; // string


/* ============================================================
   as const — KEEP LITERALS, MAKE EVERYTHING READONLY

   Objects/arrays are widened (1_one.ts). `as const` says "this exact value,
   deeply readonly":
   - strings stay literal ("active", not string)
   - arrays become readonly tuples
   - properties become readonly
   Classic pattern: an array of allowed values -> a union type from it.
   ============================================================ */

export const userStatus = { status: "active" } as const; // { readonly status: "active" }
// @ts-expect-error — Cannot assign to 'status' because it is a read-only property
userStatus.status = "inactive";

export const ROLES = ["admin", "user", "guest"] as const; // readonly ["admin", "user", "guest"]
export type Role = (typeof ROLES)[number];                // "admin" | "user" | "guest"

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value); // runtime list + compile-time type, from ONE source
}

export const horizontal = ["left", "center", "right"] as const;
export type Horizontal = (typeof horizontal)[number]; // "left" | "center" | "right"


/* ============================================================
   satisfies — CHECK AGAINST A TYPE WITHOUT LOSING THE EXACT TYPE

   const x: SomeType = value     -> x BECOMES SomeType (exact info lost)
   const x = value satisfies T   -> TS CHECKS value against T, but x keeps its
                                    own precise inferred type

   Best when the target type is WIDE (Record<string, string>, a union...) and
   you still want the specific keys/literals afterwards.
   ============================================================ */

type RouteMap = Record<string, `/${string}`>; // any key, values must start with "/"

// with an annotation: checked, but the keys are lost (any string key is "allowed")
export const routesAnnotated: RouteMap = { home: "/", about: "/about" };
routesAnnotated.contcat; // no error even with a typo — type is Record<string, ...>

// with satisfies: checked AND the exact shape is kept
export const routes = {
  home: "/",
  about: "/about",
  contact: "/contact",
} satisfies RouteMap;

export const contactPath: "/contact" = routes.contact; // literal type kept
// @ts-expect-error — Property 'contcat' does not exist (typo caught)
routes.contcat;
// @ts-expect-error — the value "about" doesn't start with "/" -> fails the RouteMap check
export const badRoutes = { about: "about" } satisfies RouteMap;

// common combo: `as const satisfies` -> readonly literals + checked
export const THEME = { primary: "#0f766e", danger: "#dc2626" } as const satisfies Record<string, string>;


/* ============================================================
   TEMPLATE LITERAL TYPES — STRING PATTERNS AS TYPES
   Like JS template strings, but for types. Unions inside multiply out.
   ============================================================ */

export type Resource = "users" | "posts" | "comments";
export type ApiRoute = `/api/${Resource}` | `/api/${Resource}/${number}`;

export const r1: ApiRoute = "/api/users";
export const r2: ApiRoute = "/api/posts/42";
// @ts-expect-error — "/api/orders" is not a valid ApiRoute
export const r3: ApiRoute = "/api/orders";

export type EventName = `on${Capitalize<"click" | "change">}`; // "onClick" | "onChange"
export type Size = `${"sm" | "md" | "lg"}-${"padding" | "margin"}`; // 6 combinations


/* ============================================================
   GOTCHAS
   - keyof on a VALUE -> error. Use keyof typeof value.
   - `as const` makes arrays readonly: .push is gone, and passing them to a
     function that expects string[] fails (accept readonly string[]).
   - An annotation (`: Type`) WIDENS to that type; satisfies keeps the
     precise type. Don't use satisfies when you WANT the wider type.
   - typeof in a JS expression (typeof x === "string") is the runtime one;
     in a type position it's the TS one.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: TS typeof vs JS typeof?
   A: JS typeof runs at runtime and returns a string. TS typeof, in a type
      position, gives the compile-time type of a value (type T = typeof x).

   Q: What does keyof return? How do you use it with an object value?
   A: A union of the type's keys. For a value: keyof typeof obj.

   Q: How do you get a union type from an array of strings?
   A: Declare it `as const` and use (typeof arr)[number].

   Q: satisfies vs a type annotation?
   A: An annotation makes the variable that (wider) type. satisfies only
      checks the value matches, and the variable keeps its exact inferred
      type (literal values, known keys).

   Q: What are template literal types used for?
   A: Typing string patterns: routes, event names, CSS class combinations —
      unions are combined automatically.
   ============================================================ */
