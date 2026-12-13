/*
typescript is javascript with types
let id:number = 5;
id = "5"; // this will throw an error

by default, typescript is compiled using pre-ES6 syntax
we can change this using the target option in tsconfig.json
to compile in a vanilla JS, tsc file-name

ts have types like number, string, boolean, array, any, void, null, undefined
"any" is used when we don't know the type

let arr:number[] = [1, 2, 3];
let dummy:any = 5;
let arr2:any[] = [1, 2, 3, "4", true];

tuples:
let tuple:[number, string] = [1, "2"];
are arrays with type order

another way to write tuples:
let tuple:(string | number | boolean)[] = [1, "2", true]

2d arrays:
let arr2d:number[][] = [
    [1, 2],
    [3, 4]
]


enum is used to define a set of named constants
enum Color {
    Red, 
    Green, 
    Blue
}
let c:Color = Color.Green;
console.log(c); // 1 
// (can edit the start value) enum Color { Red = 10, Green, Blue }


objects in typescript:
let obj: {id: number, name: string} = {
    id: 5,
    name: "John"
}

there is another way to define objects
type User = {
    id: number,
    name: string
}
let user:User = {
    id: 5,
    name: "John"
}

interface User {
    id: number,
    name: string
}
let user:User = {
    id: 5,
    name: "John"
}
same as type, but interface caanot be used in one line
type Point = number;
let p: Point = 10;

type User = {
    readonly id: number,
    name?: string
}
here id cannot be changed, name is optional


type assertion: 
is used to tell typescript that a value has a type that is different from its actual type
let someValue: any = "this is a string";
let strLength: number = (someValue as string).length;

let id: any = 5;
let Uid = <number>id;
here, id is of type any, while Uid (same value as id) is of type number

functions:
function sum(a: number, b: number): number {
    return a + b;
}

let sum = (a: number, b: number): number => {
    return a + b;
}

functions in interface:
interface obj {
    id: number,
    name: string,
    sum(a: number, b: number): number
}


classes: 

class Person {
    name: string;
    age: number;
    constructor(name: string, age: number) {
        this.name = name;
        this.age = age;
    }
}

generic types:

function identity<Type>(arg: Type): Type {
    return arg;
}

let output = identity<string>("myString");
let output2 = identity<number>(5);
*/
