# Goal
Practice literal types in a React component's props.

## Build a Button component with these requirements:

- It takes a `variant` prop that can ONLY be one of: **"primary"**, **"secondary"**, or **"danger"** (use a string literal union, not string).
- It takes a `size` prop that can ONLY be **"sm"**, **"md"**, or **"lg"**, and defaults to **"md"** if not passed.
- It takes an `onClick` prop typed correctly for a button click handler.
- It takes `children` typed correctly for whatever should be rendered inside the button.

Inside the component, use the `variant` and `size` to pick different Tailwind (or plain CSS) classes — doesn't need to be pretty, just needs to compile.

## Bonus (optional, ties into as const)
Define an array of the allowed variants using `as const` (e.g., ```const VARIANTS = ["primary", "secondary", "danger"] as const;```) and derive the `variant` prop's type FROM that array using `typeof` + indexing, instead of writing the union by hand twice.