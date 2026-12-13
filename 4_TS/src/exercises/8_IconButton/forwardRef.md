# The Problem, First:

Your Task 1 Button only had 4 hand-picked props (`variant`, `size`, `onClick`, `children`). But real usage looks like:

```tsx
<Button variant="primary" disabled className="mt-4" aria-label="Submit form" type="submit">
  Save
</Button>
```

You don't want to manually re-declare `disabled`, `className`, `aria-label`, `type`, etc. one by one — there are dozens of valid `<button>` attributes.

# Your Task:

Build an `IconButton` component that wraps a native `<button>` and:

- Accepts all normal `<button>` HTML attributes (`disabled`, `className`, `type`, `aria-*`, `onClick`, etc.) — use `React.ComponentProps<"button">` as the base.
- Adds one custom prop: `icon: React.ReactNode`.
- Removes the native `children` prop from the allowed props (an icon button shouldn't take arbitrary children — only icon and an optional label you'll add below), using `Omit<..., "children">`.
- Adds an optional `label?: string` prop — if provided, render it as text next to the icon; if not, render icon-only (and in that case, you should require `aria-label` to be passed for accessibility — don't worry about enforcing that with types, just note it in a comment).
- Spread the native props onto the actual `<button>` so things like disabled, className, onClick etc. just work without you manually listing them.

## Usage that should type-check:

```tsx
<IconButton icon={<TrashIcon />} label="Delete" onClick={handleDelete} disabled={isDeleting} />
<IconButton icon={<TrashIcon />} aria-label="Delete" className="text-red-500" />
```

Give it a shot — this exact pattern (`ComponentProps<"element"> & CustomProps`, sometimes with Omit) is something you'll reach for constantly once you notice it.