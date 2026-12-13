# TypeScript notes

TypeScript **as a language**. For TypeScript **with React** (typing props, hooks, context,
generic components) see `21_React/9_TypeScript`; practice tasks are in `src/exercises`.

| File | Topics |
|---|---|
| 1_one.ts | what TS is, type erasure, basic types, arrays vs tuples, any / unknown / never / void, inference, widening, literal types |
| 2_two.ts | object types, type vs interface, structural typing, excess property checks, index signatures, Record, enums vs unions, functions, overloads |
| 3_three.ts | typeof, keyof, indexed access, as const, satisfies, template literal types |
| 4_four.ts | generics, constraints, defaults, conditional types, infer |
| 5_five.ts | mapped types, utility types (Partial, Pick, Omit, Exclude, Extract, ReturnType, Parameters, Awaited...) |
| 6_six.ts | narrowing, discriminated unions, exhaustive checks, type guards, assertion functions, `as` and `!`, validating API data |
| 7_seven.ts | classes, modules and `import type`, .d.ts and `declare`, tsconfig essentials |

Same format as `21_React`: `====` blocks with the concept and the *why*, real code, `GOTCHAS`, `QUICK REVIEW`.

## Checking the notes
The code is real TypeScript. Lines marked `// @ts-expect-error` are examples that **must** fail.
```
npx tsc -p tsconfig.app.json --noEmit
```
No output = every example is correct (and every "error" example really errors).
You can also just open a file in VS Code and hover over things to see their types.

`_original/` has the first version of these notes (before the rewrite).
