/*
type inference:
typescript can automatically infer the type of a variable based on the value assigned to it

let id = 5;
id = "5"; // this will throw an error because TS knows id is of type number

this works for objects and arrays as well

let obj = {
    id: 5,
    name: "abdo",
};
here, id is of type number, while name is of type string

let arr = [1, '2', true];
here, arr is of type (number | string | boolean)[]


rule of thumb: 
Let inference do the work for local variables and simple returns
Write explicit types for:
    - function parameters
    - public API (exported functions, hooks, libraries)


TS typeof:
original typeof in JS runs at run time, while this typeof in TS runs at compile time

const user = {
    id: 1,
    name: "abdo",
    age: 30,
};

type User = typeof user;
no duplicates, we don't have to write the same object again

ex:
const defaultValues = {
    email: "",
    password: "",
};

instead of writing loginForm = {
    email: string, 
    password: string, 
}
we can write:
type LoginForm = typeof defaultValues;


keyof: extracts the keys from an object type

type User = {
    id: number;
    name: string;
    age: number;
};

type UserKeys = keyof User;

then:
UserKeys = 'id' | 'name' | 'age'

ex: 
function getValue<T, K extends keyof T>(obj: T, key: K): T[K] {
    return obj[key];
}
this function will work with the object's keys only

note that keyof only works with types, not values
so, most common to use keyof with typeof which converts a value to a type

const user = {
    id: 1,
    name: "abdo",
}
const userKeys = keyof typeof user;
userKeys: "id" | "name"
*/
