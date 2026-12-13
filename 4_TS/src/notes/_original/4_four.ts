/*
mapped types:
mapped types are how you build a new object type by iterating over the keys of an existing one

type User = {
    id: number;
    name: string;
}
type readonlyUser = {
    readonly [k in keyof User]: User[k]
}
result: { readonly id: number; readonly name: string; }

type optionalUser = {
    [k in keyof User]?: User[k]
}

type removeReadonly = {
    -readonly [k in keyof User]: User[k]
}
-property removes the property

type removeString = {
    [k in keyof User]: User[k] extends string ? never : User[k]
}[keyof User]
this will make a union type of all properties that are not strings


Utility Types:

Partial<T> makes all properties optional
Required<T> makes all properties required
Readonly<T> makes all properties readonly
Pick<T, K> picks properties from T
Omit<T, K> omits properties from T
Exclude<T, U> excludes properties from T
Extract<T, U> extracts properties from T
NonNullable<T> removes null and undefined
ReturnType<T> gets the return type of a function

ex: type PartialUser = Partial<User>;

button.tsx:
to remove the onClick from the button (because we already defined it), use omit
type Props = {
    handleClick: (e: React.MouseEvent<HTMLButtonElement>, id: number) => void;
} & Omit<React.ComponentProps<"button">, "onClick">
*/
/*
Discriminated Unions:

suppose we have:
type Response = {
    status: "loading" | "success" | "error";
    data?: string;
    error?: string;
}

const bad: Response = {
    status: "success",
    error: "something went wrong"
}
this is not valid, but TS cannot catch this

A discriminated union is a union of object types that all share one common property 
(the discriminant, usually called type, status, or kind) 
where each member has a different literal value for that field.

type Loading = {status: "loading"};
type Success = {status: "success", data: string};
type Error = {status: "error", error: string};

type Response = Loading | Success | Error;

this is used for Counter.tsx also

note that the discriminant should be a literal type, not just a string or number
status: "loading" | "success" | "error";
not, status: string



unknown type:
if we have an unknown type, we can't access the properties of it
unless we narrow it down using a type guard like typeof, in, instanceof, isArray, etc


function greet(name: unknown) {
    console.log(name.toUpperCase()); // error, because TS doesn't know that name is a string

    if (typeof name === "string") {
        console.log(name.toUpperCase());
    }
}

*/
