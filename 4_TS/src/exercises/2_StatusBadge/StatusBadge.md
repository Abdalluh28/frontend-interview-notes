# Task 2: Combine Record, Discriminated Unions, and Satisfies in a Real Component

## Build a `StatusBadge` component:

### Define a `Status` union type:
```typescript
type Status = "idle" | "loading" | "success" | "error";
```

### Define a config object that maps each `Status` to a `{ label: string; color: string }`
- Use `Record<Status, StatusConfig>` so TypeScript forces you to handle every status (no forgetting one).

```typescript
type StatusConfig = {
  label: string;
  color: string;
};

const statusMap: Record<Status, StatusConfig> = {
  // fill this in
};
```

### Build the component itself as a discriminated union of props, not just `{ status: Status }`. Specifically:
- When `status` is "error", the component requires an extra `message: string` prop (the error message to show).
- For every other status, there is no `message` prop at all.

This means your `Props` type should look something like:
```typescript
type Props =
  | { status: "idle" | "loading" | "success" }
  | { status: "error"; message: string };
```

### Inside the component:
- Render the label and color from `statusMap[props.status]`, and if (and only if) `props.status === "error"`, also render `props.message`.

## Bonus (optional):
- Rewrite the `statusMap` object using `satisfies Record<Status, StatusConfig>` instead of the type annotation,
and think about whether it actually buys you anything different here compared to the plain annotation.
(Hint: it's a good test of whether you really get the annotation-vs-satisfies distinction, since the answer here is more subtle than the routes example.)