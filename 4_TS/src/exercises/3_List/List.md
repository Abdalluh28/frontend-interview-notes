# Task 3: Generics in a Real Component (with a `keyof` Constraint)

This task revisits generics, now applied to create a reusable component across different data types, with an added callback for fetching.

## Build a Generic `List<T>` Component

The component should work with any array of items — strings, numbers, objects, etc. This means the component itself needs to be generic: `List<T>`.

### Props:
- `items`: `T[]` — the array to render.
- `renderItem`: `(item: T) => React.ReactNode` — a function provided by the caller to render each item.
- `keyExtractor`: `(item: T) => string | number` — a function to get a unique key for each item (used as React's `key` prop).

### Implementation:
Inside the component, use `.map()` over `items`, calling `renderItem` for content and `keyExtractor` for the key.

## Usage Example
You should be able to write this code and have it type-check correctly:
```tsx
type User = { id: number; name: string };
const users: User[] = [{ id: 1, name: "Abdo" }, { id: 2, name: "Sara" }];

<List
  items={users}
  keyExtractor={(u) => u.id}
  renderItem={(u) => <span>{u.name}</span>}
/>
```

## Bonus (Harder, Optional): Constrain T Using `keyof`

Instead of passing a free-form function for keys, force the caller to pass the name of a key on `T` whose value is `string | number`. The component then extracts this key automatically.

### Example:
```tsx
<List
  items={users}
  keyField="id"   // must be a key of User whose value is string|number — "name" would be rejected
  renderItem={(u) => <span>{u.name}</span>}
/>
```

Think about how you'd write the type for `keyField` using `keyof T`, and how to constrain it so that only keys with values of type `string | number` are allowed (hint: this involves conditional types combined with `keyof`).