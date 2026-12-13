/*
Template Literal Types:
like JS, we can use template literals to create literal types

type Resource = "users" | "posts" | "comments";
type Routes = `api/${Resource}` | `api/${Resource}/${number}`

ex: api/users, api/posts, api/comments, api/comments/1


record: 
Record<Keys, Type> is a built-in utility type used to construct an object type 
with a specific set of keys and a uniform value type

the main use case is to ensure that an object has a specific set of keys
type Role = "admin" | "teacher" | "student";
const permissions: Record<Role, string[]> = {
    admin: ["*"],
    teacher: ["create", "read"],
    student: ["read"]
}
if we forgot to add student (or adding a new role), TS will throw an error


another ex:
type Lang = "Arabic" | "English" | "French";
const messages: Record<Lang, string> = {
    Arabic: "مرحبا",
    English: "Hello",
    French: "Bonjour",
}

use record whenever we have a fixed set of keys
like status->colors, role->permissions, country->flag


satisfies:
satisfies is a keyword used to check if a value matches a specific type 
without widening or losing its exact, narrow inferred type

type Routes = {
    home: "/",
    about: "/about",
    contact: "/contact",
}
const routes = {
    home: "/",
    about: "/about",
    contact: "/contact",
} satisfies Routes

this ensures that routes is of type Routes without widening its values type
so routes.contact is not of type string, but of type "/contact"
also any missing key will throw an error
*/
