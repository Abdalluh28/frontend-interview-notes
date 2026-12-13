// 19_TS 5 — Mapped types and utility types (Partial, Pick, Omit, Exclude, Extract, ReturnType, Parameters, Awaited...)
// Check: `npx tsc -b` in 19_TS. Lines marked @ts-expect-error MUST error.
// Docs: https://www.typescriptlang.org/docs/handbook/2/mapped-types.html | https://www.typescriptlang.org/docs/handbook/utility-types.html
// (rewritten from src/notes/_original/4_four.ts)

/* ============================================================
   MAPPED TYPES — BUILD AN OBJECT TYPE BY LOOPING OVER KEYS

       { [K in keyof T]: T[K] }        copy of T
   Modifiers:  readonly / ?  add,   -readonly / -?  remove
   `as` renames or filters keys (never = drop the key)
   ============================================================ */

export type User = { readonly id: number; name: string; email?: string; age: number };

export type ReadonlyUser = { readonly [K in keyof User]: User[K] };
export type OptionalUser = { [K in keyof User]?: User[K] };
export type MutableUser = { -readonly [K in keyof User]: User[K] };   // removes readonly
export type CompleteUser = { [K in keyof User]-?: User[K] };          // removes ? (email required)

// key remapping with `as`
export type Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };
export type UserGetters = Getters<{ name: string; age: number }>; // { getName: () => string; getAge: () => number }

// filter keys: keep only the string properties
export type StringProps<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };
export type UserStrings = StringProps<{ id: number; name: string; city: string }>; // { name: string; city: string }

// keys whose value is NOT a string, as a union (mapped type + indexed access)
export type NonStringKeys<T> = { [K in keyof T]: T[K] extends string ? never : K }[keyof T];
export type NSK = NonStringKeys<{ id: number; name: string; active: boolean }>; // "id" | "active"


/* ============================================================
   UTILITY TYPES — FOR OBJECT TYPES (work on PROPERTIES)

   Partial<T>     all properties optional          (update/patch payloads)
   Required<T>    all properties required
   Readonly<T>    all properties readonly
   Pick<T, K>     only the keys K                  (a smaller view)
   Omit<T, K>     everything except K              (create payload without id)
   Record<K, V>   object with keys K and values V  (2_two.ts)
   ============================================================ */

export type UpdateUser = Partial<User>;                 // PATCH body
export type CreateUser = Omit<User, "id">;              // server creates the id
export type UserPreview = Pick<User, "id" | "name">;    // list item

export const patch: UpdateUser = { name: "Ali" };
export const newUser: CreateUser = { name: "Sara", age: 25 };
// @ts-expect-error — 'id' does not exist in type CreateUser
export const withId: CreateUser = { id: 1, name: "Sara", age: 25 };

// React example (from exercises/1_button): replace a native prop with your own version
// type Props = { onClick: (id: number) => void } & Omit<React.ComponentProps<"button">, "onClick">;


/* ============================================================
   UTILITY TYPES — FOR UNION TYPES (work on union MEMBERS)

   Exclude<T, U>     remove members of T assignable to U
   Extract<T, U>     keep only members of T assignable to U
   NonNullable<T>    remove null and undefined
   ⚠ Exclude/Extract do NOT remove object properties — that's Omit/Pick.
   ============================================================ */

export type Status = "idle" | "loading" | "success" | "error";
export type Busy = Extract<Status, "loading">;              // "loading"
export type Finished = Exclude<Status, "idle" | "loading">; // "success" | "error"
export type MaybeName = string | null | undefined;
export type Name = NonNullable<MaybeName>;                   // string

export type Position = `${"top" | "center" | "bottom"}-${"left" | "center" | "right"}`;
export type ToastPosition = Exclude<Position, "center-center">; // 8 positions (like components/Toast.tsx)


/* ============================================================
   UTILITY TYPES — FOR FUNCTIONS & PROMISES

   ReturnType<F>     what F returns
   Parameters<F>     F's parameters as a tuple
   Awaited<T>        the value inside a Promise (recursively)
   ============================================================ */

export async function getUser(id: number, withPosts: boolean) {
  return { id, name: "Abdo", posts: withPosts ? ["hello"] : [] };
}

export type GetUserReturn = ReturnType<typeof getUser>;        // Promise<{ id: number; name: string; posts: string[] }>
export type FetchedUser = Awaited<ReturnType<typeof getUser>>; // { id: number; name: string; posts: string[] }
export type GetUserArgs = Parameters<typeof getUser>;          // [id: number, withPosts: boolean]

// e.g. wrap a function and keep its exact signature
export function withLogging<F extends (...args: never[]) => unknown>(fn: F) {
  return (...args: Parameters<F>): ReturnType<F> => {
    console.log("calling with", args);
    return fn(...args) as ReturnType<F>;
  };
}
export const loggedGetUser = withLogging(getUser);
loggedGetUser(1, true);
// @ts-expect-error — Argument of type 'string' is not assignable to parameter of type 'number'
loggedGetUser("1", true);


/* ============================================================
   COMBINING THEM (real-world shapes)
   ============================================================ */

export type Product = { id: number; name: string; price: number; createdAt: string };
export type ProductForm = Omit<Product, "id" | "createdAt">;          // form values
export type ProductUpdate = Partial<ProductForm> & Pick<Product, "id">; // id required, rest optional

export const update: ProductUpdate = { id: 7, price: 55 };
// @ts-expect-error — Property 'id' is missing
export const updateNoId: ProductUpdate = { price: 55 };


/* ============================================================
   GOTCHAS
   - Exclude/Extract are for UNIONS; Omit/Pick are for OBJECT PROPERTIES.
   - Partial is shallow: nested objects stay required inside.
   - Omit<T, "typo"> doesn't error on unknown keys (K is keyof any).
   - ReturnType of an async function is a Promise -> wrap in Awaited.
   - ReturnType needs a TYPE: ReturnType<typeof fn>, not ReturnType<fn>.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What is a mapped type?
   A: A type built by iterating over keys: { [K in keyof T]: ... }, with
      modifiers (readonly, ?, and - to remove them) and `as` to rename/filter.

   Q: Omit vs Exclude?
   A: Omit removes PROPERTIES from an object type. Exclude removes MEMBERS
      from a union type.

   Q: How do you type a PATCH payload and a create payload from one model?
   A: Partial<T> for updates (often & Pick<T, "id">), Omit<T, "id" | ...>
      for creation.

   Q: How do you get the resolved type of an async function's result?
   A: Awaited<ReturnType<typeof fn>>.

   Q: Name the utility types you use most.
   A: Partial, Pick, Omit, Record, ReturnType, Parameters, Awaited,
      NonNullable, Exclude/Extract.
   ============================================================ */
