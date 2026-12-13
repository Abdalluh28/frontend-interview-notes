# Frontend Interview Notes

My personal reference for frontend interviews: JavaScript in depth, HTML/CSS and the browser, React, TypeScript, HTTP, system design, build tools and git.
Most files follow the same format: a header with links to the docs, `====` blocks that explain each concept and **why** it works that way, then `GOTCHAS` and a `QUICK REVIEW` to test yourself.

## Contents

| Folder | Summary |
|---|---|
| [1_UDKJS](1_UDKJS) | JavaScript in depth, following *You Don't Know JS*: up & going, scope & closures, `this` & prototypes, types & grammar, async & performance, ES6+, coding JS from scratch, the browser, plus javascript.info notes. |
| [2_CSS](2_CSS) | HTML, CSS & the browser as live HTML pages: semantics, forms, accessibility, cascade, layout (Flexbox/Grid), responsive design, modern CSS, rendering, events, storage, CORS, XSS/CSRF. |
| [3_React](3_React) | React organized by concept (state, effects, refs, context, performance, patterns, TypeScript, routing, forms, state management, React Query, architecture, testing, Next.js, React 19), with a Vite playground to run every demo. |
| [3_React_Jonas](3_React_Jonas) | Code from Jonas Schmedtmann's React course: project starters and finals (pizza menu, usePopcorn, WorldWise, Fast React Pizza, The Wild Oasis, Next.js). |
| [4_TS](4_TS) | TypeScript notes (`src/notes`) and exercises in a React + TypeScript + Vite app. |
| [5_HTTP_Networking](5_HTTP_Networking) | Runnable Node scripts on HTTP: methods & status codes, caching, auth (sessions, JWT, OAuth/PKCE), real-time (SSE, WebSockets), what happens when you type a URL, REST vs GraphQL. |
| [6_Frontend_System_Design](6_Frontend_System_Design) | The RADIO framework plus worked case studies: autocomplete, news feed, chat app, e-commerce. |
| [7_Build_Tools](7_Build_Tools) | npm & semver, modules, a mini bundler built from scratch, Vite, transpiling, ESLint/Prettier, CI and deployment. |
| [8_git](8_git) | Git commands and notes: init, staging, commits, branches, remotes and more. |

## How to run the notes

Requirements: [Node.js](https://nodejs.org) 18+ (22+ for the WebSocket demo in `5_HTTP_Networking/4_four.js`).

- **`.js` notes** (`1_UDKJS`, `5_HTTP_Networking`, `7_Build_Tools`, `8_git`): run a file with Node, e.g.
  ```
  cd 5_HTTP_Networking
  node 1_one.js
  ```
- **HTML pages** (`2_CSS`): open any `.html` file in a browser, or use the VS Code *Live Server* extension.
- **Markdown notes** (`6_Frontend_System_Design`, `7_Build_Tools/3_three.md`): read on GitHub or press `Ctrl+Shift+V` in VS Code.
- **React** (`3_React`): see [3_React/HOW_TO_RUN.md](3_React/HOW_TO_RUN.md).
  ```
  cd 3_React
  npm install
  npm run dev      # playground at http://localhost:5173
  npm test         # Vitest
  ```
- **TypeScript** (`4_TS`) and each **course project** in `3_React_Jonas`: `cd` into the project, then `npm install` and `npm run dev`.

`node_modules`, build output and `.env` files are not committed. Projects that need environment variables (for example the Supabase-based Wild Oasis apps) need their own `.env` file.
