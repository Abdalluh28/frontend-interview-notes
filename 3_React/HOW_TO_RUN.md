# How to run the examples in this folder

Run every command in a terminal opened in the `21_React` folder itself (not inside `0_playground`):

```
cd "D:\first project\21_React"
```

---

## 1. First time only (or whenever `package.json` changes)

```
npm install
```

This installs every library once, into `node_modules` inside `21_React`, and all the folders use it.
`package.json` lives in `21_React` itself, not in `0_playground`.

---

## 2. Try any example

1. Start the playground:
   ```
   npm run dev
   ```
2. Open the link it prints (usually `http://localhost:5173`).
3. Open `0_playground/src/App.jsx` and import the example straight from its notes file:
   ```jsx
   import { QueueDemo } from "../../3_How_React_Works/3_three.jsx";

   export default function App() {
     return <QueueDemo />;
   }
   ```
4. Save. The page updates by itself.
5. Press **F12** and open the console to see the `console.log` output.

**Finding example names:** in each file, any component with `export` in front of it can be imported.

**Several examples at once:**
```jsx
import { SamePositionDemo, KeyResetDemo } from "../../3_How_React_Works/2_two.jsx";

export default function App() {
  return (
    <>
      <SamePositionDemo />
      <KeyResetDemo />
    </>
  );
}
```

To stop the server: **Ctrl + C** in the terminal.

---

## 3. Tests

```
npm test
```

Runs every `*.test.jsx` file (the ones in `16_Testing`) and keeps watching: tests re-run whenever you change a file. Quit with **q** or **Ctrl + C**.

To run a single file:
```
npx vitest 16_Testing/1_one
```

---

## 4. TypeScript

```
npm run typecheck
```

Checks the types in `9_TypeScript` and `0_playground`. No output means everything is fine.

---

## Notes

| Situation | What to do |
|---|---|
| A TypeScript example (`.tsx`) | Create `src/App.tsx` instead of `App.jsx`, and update the import in `src/main.jsx` if needed |
| Examples from `11_Routing` | Render the example on its own, because it controls the whole URL |
| The console prints everything twice | That's `<StrictMode>` in `0_playground/src/main.jsx`. Remove it if you want to count renders |
| `17_SSR&Next.js` and `15_Architecture/1_one.jsx` | Explanations only, no runnable examples (Next.js doesn't run in the playground) |
| React Query examples | The Devtools button at the bottom left shows the cache |
| An error says a package is missing | Run `npm install` again |
| The `14_React_Query/4_four.jsx` example | It uses `ErrorBoundary` from `10_Errors&Suspense&Portals/1_one.jsx`, so keep both folders where they are |

---

## How to study

- **First pass:** go in order from `1_Fundamentals` to `18_React19&Modern`, and run the examples as you read. If something isn't clear, open the `// Docs:` link at the top of the file.
- **Quick review:** read only `GOTCHAS` and `QUICK REVIEW` at the end of each file. If you can't answer a question, go back to the explanation above it.
