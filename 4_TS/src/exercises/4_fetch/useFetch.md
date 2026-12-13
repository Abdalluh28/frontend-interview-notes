# Task 4: A Generic `useFetch<T>` Hook — Combining Generics, Discriminated Unions, and Async Typing

This task brings together almost everything so far: generics, the discriminated-union state pattern from Task 2, and adds a new piece — typing async/fetch correctly.

## Build a `useFetch<T>` Custom Hook:
- It takes a `url: string` parameter.
- It manages state using the same discriminated-union shape as your `StatusBadge` task — but now the states carry actual data:

```typescript
type FetchState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };
```
- Use `useState<FetchState<T>>({ status: "idle" })` to hold it.
- Inside a `useEffect`, fetch the URL, and transition through the states:
  - Set `status: "loading"` before the fetch starts.
  - On success, parse the JSON (typed as T) and set `status: "success"`, `data: ...`
  - On failure (network error, bad response), set `status: "error"`, `message: ...`.
- The hook should return the `FetchState<T>` (just the state itself, nothing fancier yet).

## Usage Example That Should Type-Check:
```tsx
type Post = { id: number; title: string };

function PostList() {
  const state = useFetch<Post[]>("/api/posts");

  if (state.status === "loading") return <p>Loading...</p>;
  if (state.status === "error") return <p>Error: {state.message}</p>;
  if (state.status === "success") {
    return (
      <ul>
        {state.data.map((p) => (
          <li key={p.id}>{p.title}</li>
        ))}
      </ul>
    );
  }
default null; // idle
}
```

## Things to Consider When Writing It:
don't overthink, just be aware of:
- What does fetch()'s return type look like by default, and where do you need to tell TypeScript "trust me, this JSON is shaped like T"? *(Hint: this is another legitimate use of `as`, similar to Task 3's.)*
d- How do you work around that `useEffect`'s callback can't be async directly?
d- Should URL be a dependency of your `useEffect`?