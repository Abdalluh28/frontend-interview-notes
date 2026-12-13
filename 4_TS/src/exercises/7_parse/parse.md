# Task 7: Function Overloads — One Function, Multiple Valid Call Signatures

This is a genuinely new topic for you — nothing in your notes touches it yet. It solves a specific problem: sometimes a function's return type depends on which arguments were passed, in a way a single generic can't express cleanly.

## The Motivating Problem:

Imagine a `getElement` helper:

```typescript
function getElement(selector: string) {
  return document.querySelector(selector);
}
```

This returns `Element | null` — too vague. If you call `getElement("#my-input")` you know you want an `HTMLInputElement`, and if you call `getElement(".my-button")` you want an `HTMLButtonElement`. A single generic signature like `getElement<T>(selector: string): T | null` technically works but doesn't enforce anything — you could lie and pass any `T` you want, TypeScript won't stop you.

Overloads let you declare multiple valid "shapes" of calling the same function, each tied to specific input.

## Your Task:

Build an overloaded function `parseValue`:

Write three overload signatures (just the type signatures, no body) plus one implementation signature:
- `parseValue(value: string, type: "number"): number`
- `parseValue(value: string, type: "boolean"): boolean`
- `parseValue(value: string, type: "string"): string`

The actual implementation (the one with a body) needs a signature broad enough to cover all three cases — something like:
```typescript
function parseValue(value: string, type: "number" | "boolean" | "string"): number | boolean | string {
  // real logic here
}
```
Inside the implementation:
- If `type === "number"`, return `Number(value)`.
- If `type === "boolean"`, return `value === "true"`.
- If `type === "string"`, return `value as-is`.

## Usage that should type-check with the correct, specific return type at each call site (no union, no cast needed at the call site):

```typescript
const a = parseValue("42", "number");   // a: number
const b = parseValue("true", "boolean"); // b: boolean
const c = parseValue("hello", "string"); // c: string
```

- `a.toFixed(2);` should work — TypeScript knows `a` is a `number`
to check this behavior.
- `b ? "yes" : "no";` should work — TypeScript knows `b` is a `boolean`
to verify this behavior.

**Think about this as you write it:** Why do you need the overload signatures at all — why can't you just write the single implementation signature and call it done? (Hint: think about what a's type would be if you deleted the three overload lines and only kept the implementation signature.)