# Task 6: A Typed Context + Custom Hook Handling the Undefined Default Problem

## The Problem, First:

```typescript
const ThemeContext = createContext<{ theme: string; toggle: () => void }>(undefined);
```

This won't even compile — `createContext` needs some default matching the type, but you don't have a real one yet at the top level (no theme, no real toggle). The common workaround is:

```typescript
const ThemeContext = createContext<{ theme: string; toggle: () => void } | undefined>(undefined);
```

But now every consumer of this context has to deal with `theme` possibly being `undefined`, even though in practice you always wrap the app in a `<ThemeProvider>` and it's never actually `undefined` at the point of use. That's annoying and defeats the purpose.

## Your Task — Solve It Properly:

### Define:
```typescript
type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  toggleTheme: () => void;
};
```
Create the context typed as `ThemeContextValue | undefined`, defaulted to `undefined`.

### Build a `ThemeProvider` component that:
- Takes `children: React.ReactNode` as props.
- Uses `useState<Theme>("light")` internally.
- Provides `{ theme, toggleTheme }` via the context, where `toggleTheme` flips between "light" and "dark".

### Build a custom hook `useTheme()` that:
- Calls `useContext(ThemeContext)`.
- If the value is `undefined`, throws an error (e.g., "useTheme must be used within a ThemeProvider") rather than returning `undefined`.
- Returns the narrowed, non-`undefined` `ThemeContextValue` otherwise.

## Explanation:
Think about why step 4's throw is the key trick — it means every place that calls `useTheme()` gets back a `ThemeContextValue` (never | undefined) with zero extra type gymnastics at the call site. Try to explain in your own words why TypeScript allows the return type to be narrowed after that if check throws.