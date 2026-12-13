# 24_Build_Tools 3 — Transpiling & browser targets, linting & formatting, git hooks, env/modes, monorepos, CI/CD & deployment

Docs: [Vite — build](https://vite.dev/guide/build) · [ESLint — configuration](https://eslint.org/docs/latest/use/configure/) · [Prettier](https://prettier.io/docs/) · [GitHub Actions](https://docs.github.com/en/actions) · [npm workspaces](https://docs.npmjs.com/cli/using-npm/workspaces) · [Turborepo](https://turborepo.com/docs)

(Notes only — the commands are for your real projects.)

---

## ==== TRANSPILING, TARGETS, POLYFILLS ====

**Transpiling** = rewriting code into another version/flavor of JavaScript:
- TypeScript → JavaScript (types removed)
- JSX → `jsx()` calls (21_React/1_Fundamentals/1)
- new syntax → older syntax for old browsers (`?.`, `??`, class fields...)

Tools: **Oxc** (inside Vite 8 / Rolldown), **SWC** (Next.js, Rust), **esbuild** (Go), **Babel** (JavaScript, oldest, most plugins — slower).

**Targets**: which browsers you support decides how much is rewritten.
- Vite: `build.target` (default: "Baseline Widely Available" browsers); many tools read a **browserslist** (`"> 0.5%, last 2 versions, not dead"`).

**Syntax vs APIs**: transpiling only rewrites SYNTAX. Missing APIs (`Array.prototype.findLast`, `structuredClone`) need a **polyfill** (code that adds them), e.g. via core-js or `@vitejs/plugin-legacy` for very old browsers.

**TypeScript in builds**: Vite/Oxc/SWC/esbuild only **strip** types (fast) and never check them → run `tsc --noEmit` (or `tsc -b`) in the build script/CI (`"build": "tsc -b && vite build"`).

---

## ==== LINTING & FORMATTING ====

| Tool | Job | Example |
|---|---|---|
| **ESLint** | finds BUGS and bad patterns | unused variables, missing hook deps (`react-hooks/exhaustive-deps`), `==` vs `===`, a11y (`jsx-a11y`) |
| **Prettier** | FORMATS code (style only) | quotes, semicolons, line width, indentation |
| **TypeScript** | type errors | wrong props, possibly undefined |

- ESLint 9+ uses **flat config**: one `eslint.config.js` exporting an array of configs (old `.eslintrc` files are legacy).
- Don't make ESLint argue about formatting: let Prettier format, ESLint find problems (`eslint-config-prettier` turns off conflicting rules).
- Faster Rust alternatives: **Biome** (lint + format in one tool), **Oxlint**.
- Editor: format on save + ESLint extension; the same rules run in CI.

```js
// eslint.config.js — what the current Vite React + TS template generates (see 19_TS/eslint.config.js)
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,   // rules of hooks + exhaustive-deps (+ React Compiler rules)
      reactRefresh.configs.vite,
    ],
    languageOptions: { globals: globals.browser },
  },
]);
```

---

## ==== GIT HOOKS: husky + lint-staged ====

Run checks automatically before a commit, only on the files you changed:
```json
// package.json
"scripts": { "prepare": "husky" },
"lint-staged": { "*.{js,jsx,ts,tsx}": ["eslint --fix", "prettier --write"] }
```
`.husky/pre-commit` → `npx lint-staged`. Optional: **commitlint** for messages like `feat: add cart page`, `fix: ...` (Conventional Commits).
Hooks can be skipped (`--no-verify`) → CI is the real gate.

---

## ==== ENVIRONMENT VARIABLES & MODES (Vite) ====

- `.env`, `.env.development`, `.env.production`, `.env.local` (git-ignored, your machine only)
- only `VITE_`-prefixed vars reach the client: `import.meta.env.VITE_API_URL`
- `import.meta.env.MODE` / `DEV` / `PROD`; custom modes: `vite build --mode staging` → `.env.staging`
- everything in the frontend bundle is PUBLIC → no secrets (21_React/15_Architecture/2)
- commit `.env.example` with the variable names, not the values

---

## ==== MONOREPOS ====

One repository with several packages/apps:
```
apps/web        (React/Next.js)      apps/admin       apps/mobile
packages/ui     (shared components)  packages/api-client   packages/config (eslint/tsconfig)
```
+ share code and types without publishing to npm, one PR changes API client + app together, consistent tooling
- bigger repo, needs tooling

Tools: **npm/pnpm workspaces** (link local packages: `"@shop/ui": "workspace:*"` in pnpm), **Turborepo** or **Nx** (run tasks only for what changed + caching: `turbo run build`).

---

## ==== CI/CD ====

**CI (Continuous Integration)**: on every push/PR a server installs, lints, type-checks, tests and builds. Broken code can't be merged.
**CD (Continuous Deployment)**: after merge, deploy automatically (staging/production).

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci                # exact lockfile versions (1_one.js)
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test -- --run     # vitest once, not watch mode
      - run: npm run build
```
(check the latest major versions of `actions/checkout` / `setup-node` when you set this up)

---

## ==== DEPLOYMENT (frontend) ====

- **Vercel / Netlify / Cloudflare Pages**: connect the GitHub repo → every push builds and deploys; **preview deployments** per PR (a URL to review); env vars in their dashboard. Natural home for Next.js (Vercel).
- **Static SPA** (Vite build = files in `dist/`): any static host/CDN. Needs the **SPA fallback**: serve `index.html` for unknown paths, or refreshing `/orders` gives 404 (21_React/11_Routing/1). Netlify: `_redirects` `/* /index.html 200`; Vercel: rewrites in `vercel.json`.
- **Docker** (company servers): multi-stage image — stage 1 `node` runs `npm ci && npm run build`, stage 2 `nginx` serves `dist/` with `try_files $uri /index.html;`.
- Caching headers on deploy: `index.html` no-cache, hashed assets immutable (22_HTTP_Networking/2).
- Node version pinned for everyone: `.nvmrc` / `"engines"` / Volta.
- Rollback = redeploy the previous build; feature flags to ship code turned off.

---

## ==== GOTCHAS ====
- Vite builds succeed with type errors unless `tsc` runs in the build/CI.
- Transpiling doesn't add missing APIs (needs polyfills).
- ESLint and Prettier fighting over formatting.
- Secrets in `VITE_` variables or committed `.env` files.
- SPA deployed without the index.html fallback → 404 on refresh.
- `npm install` instead of `npm ci` in CI → "works locally, fails in CI".
- Different Node versions on dev machines and CI.

---

## ==== QUICK REVIEW ====

**Q: Transpiling vs polyfilling?**
A: Transpiling rewrites new syntax/TS/JSX into code the target can run; polyfills add missing runtime APIs.

**Q: ESLint vs Prettier?**
A: ESLint finds problems and bad patterns; Prettier only formats. Use both, with Prettier owning formatting.

**Q: Why do Vite builds need tsc?**
A: Vite strips types without checking them; tsc --noEmit (or tsc -b) does the type checking.

**Q: What does a CI pipeline for a frontend app run?**
A: npm ci, lint, type-check, tests, build — on every push/PR — before deploying.

**Q: What is a monorepo and which tools help?**
A: One repo with several apps/packages sharing code; workspaces link packages and Turborepo/Nx run and cache tasks only for what changed.

**Q: How do you deploy a Vite SPA correctly?**
A: Build to static files, host on a CDN/static host with an index.html fallback for client routes, no-cache for index.html and long caching for hashed assets.
