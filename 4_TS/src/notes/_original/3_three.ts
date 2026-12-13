/*
literal types & as const:

let id = 5; 
here TS widens the type of id to number

const id = 5;
here TS widens the type of id to 5, not number
id = 4; // this will throw an error 
this works for primitives only (strings, numbers, booleans), not for objects and arrays

to make this work for objects and arrays, we can use (as const)

const user = {
    status: "active";
} as const;
user.status = "inactive"; // this will throw an error
user.status is now readonly

array ex:
const horizontalPosition = ["left", "center", "right"] as const;
const verticalPosition = ["top", "middle", "bottom"] as const;

type horizontalProps = typeof horizontalPosition[number]; // "left" | "center" | "right"
type verticalProps = typeof verticalPosition[number]; // "top" | "middle" | "bottom"


indexed access types:
type User = {
    id: number;
    name: string;
}
we can do this: type userName = string;
but it's a duplication
instead:
type userName = user["name"]; // string
when name's type change in the User, it will change here as well

if it's an array, we can use arr[number] to get the type of all elements in this array
that's the pattern used above

const roles = ["admin", "user", "guest"] as const;
type Role = typeof roles[number]; // "admin" | "user" | "guest"
*/
/*
generics:

function identity<T>(value: T): T {
    return value;
}

identity(5); // 5
identity("5"); // "5"
identity(true); // true

in tsx files, we usually write it like this:
let identity = <T,>(value: T) {...}  // using the trailing comma trick 
to stop the .tsx parser from thinking <T> is a JSX tag

we can merge multiple types:
function merge<T, U>(obj1: T, obj2: U): T & U {
    return {
        ...obj1;
        ...obj2;
    }
}

merge({ id: 1 }, { name: "abdo" }); // {id: 1, name: "abdo"}


to add constraints:
function printLength<T extends { length: number }>(value: T) {
    console.log(value.length);
}

printLength("abdo"); // 4
printLength(2); // this will throw an error because 2 has no length property


extends means that T must satisfy this object shape
T extends {id: number} 
here, any object has id is acceptable
*/
/*
Conditional Types
If a type satisfies a condition, use one type. Otherwise, use another.

T extends U ? X : Y
If T is assignable to U, the resulting type is X; otherwise Y.

type isString<T> = T extends string ? true : false;
type A = isString<string>; // true
type B = isString<number>; // false

this is how Exclude works:
type Exclude<T, U> = T extends U ? never : T;
like toast.tsx
every dir is checked and if it's center-center, it's never (never disapears in unions)

infer: 
type ElementType<T> = T extends (infer U)[] ? U : never
this means: If T is an array of something, capture that something as U and return it

type A = ElementType<string[]>; // string
type B = ElementType<number>; // never (number is not an array)
*/