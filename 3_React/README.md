# React — My Reference

My long-term reference for understanding React in depth, written the same way as
`16_UDKJS`: one folder per topic, files named `1_one`, `2_two`, ...
Organized by **concept**, not by course project.
Sources: Jonas Schmedtmann's React course (`17_React_Jonas`) + react.dev.

## How a file is written
1. Header: what the file covers + `// Docs:` links to the matching react.dev pages
2. `====` blocks with a CAPS title -> the concept and **why** it works that way
3. Small exported demo components -> import one into `0_playground/src/App.jsx` and run it
4. `GOTCHAS` -> common mistakes and how to fix them
5. `QUICK REVIEW` -> short questions & answers to check I still understand it

## Setup & commands (all from the root of `21_React`)
Full step-by-step guide: [HOW_TO_RUN.md](HOW_TO_RUN.md)

```
npm install          # once, and again when package.json changes
npm run dev          # playground at http://localhost:5173 (0_playground)
npm test             # run every *.test.jsx (Vitest, watch mode)
npm run typecheck    # TypeScript check of 0_playground and 9_TypeScript
```
To try a demo: import it in `0_playground/src/App.jsx` from its notes file, e.g.
`import { QueueDemo } from "../../3_How_React_Works/3_three.jsx";` and render it.
TypeScript notes are `.tsx`: use `src/App.tsx` (Vite runs .tsx out of the box).

## Roadmap
| Folder | Topics | Status |
|---|---|---|
| 0_playground | Vite app to run any demo (packages are installed once at the root: React 19, TypeScript, React Router, react-hook-form, zod, Zustand, Redux Toolkit, React Query, Vitest) | done |
| 1_Fundamentals | JSX, elements, components, props, children, conditional rendering, lists, events | done |
| 2_State | useState, rules of hooks, lifting state, derived state, structuring state, controlled vs uncontrolled, nested updates | done |
| 3_How_React_Works | render vs commit, reconciliation, diffing, keys, batching, Fiber, concurrent rendering, StrictMode | done |
| 4_Effects | useEffect anatomy, deps, cleanup, fetching & race conditions, stale closures, you might not need an effect | done |
| 5_Refs | useRef, refs vs state, DOM refs, ref as prop (React 19) / forwardRef, useImperativeHandle, callback refs | done |
| 6_Reducer&Context | useReducer, Context API, context + reducer, context re-render problem, optimizing context | done |
| 7_Performance | wasted renders, profiler, moving state down, children trick, memo, useMemo, useCallback, code splitting, virtualization, debounce, React Compiler | done |
| 8_Custom_Hooks&Patterns | custom hooks (useToggle, useLocalStorageState, useFetch, useOutsideClick, useKey), compound components, render props, HOC, controlled/uncontrolled props | done |
| 9_TypeScript | typing props, children, native props, events, union props, hooks, reducers, refs, context, generic components, API data (TS language itself: `19_TS/src/notes`) | done |
| 10_Errors&Suspense&Portals | error boundaries (render vs async errors, placement, reset), Suspense & use(promise), transitions, portals (modal, toasts) | done |
| 11_Routing | React Router v8: modes, nested routes & layouts, params, navigation, search params as state, loaders, actions, pending UI, protected & lazy routes | done |
| 12_Forms | forms by hand, validation UX, React 19 form actions (useActionState, useFormStatus), react-hook-form, zod, Controller, useFieldArray | done |
| 13_State_Management | types of state & where they live, Zustand (selectors, persist), Redux Toolkit (slices, thunks), choosing a tool | done |
| 14_React_Query | cache architecture, useQuery, keys, status vs fetchStatus, staleTime/gcTime, options, pagination, useQueries, queryOptions, mutations, invalidation, optimistic updates, infinite queries, Suspense, prefetching, persistence (merged from `16_UDKJS/7_javascript_info/2_React_Query`) | done |
| 15_Architecture | feature-based structure, import rules, colocation, API layer (client, services, query hooks), env variables, auth flow, token storage, permissions, providers order | done |
| 16_Testing | what to test, Vitest + React Testing Library, queries, user-event, MSW, custom render with providers, renderHook, fake timers, E2E | done |
| 17_SSR&Next.js | CSR/SSR/SSG/ISR, hydration & mismatches, streaming, Server vs Client Components, "use client", Server Functions, Next.js 16 App Router, Cache Components, proxy | done |
| 18_React19&Modern | Actions, useOptimistic, metadata & resource APIs, removed APIs, Activity, useEffectEvent, ViewTransition, Fragment refs (React 19.0 → 19.3) | done |
