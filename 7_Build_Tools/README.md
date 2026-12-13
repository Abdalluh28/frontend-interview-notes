# Build Tools & Tooling — My Reference

What happens between "I wrote some code" and "users load the app": npm, modules, bundlers, linters, CI, deployment.
Same format as the other folders (`====` sections, `GOTCHAS`, `QUICK REVIEW`).

```
cd "D:\first project\24_Build_Tools"
node 1_one.js
node 2_two.js
```
Node 18+, no `npm install`. `3_three.md` is notes only (open with Ctrl+Shift+V in VS Code).

| File | Topics |
|---|---|
| 1_one.js | npm & package.json, scripts, dependencies vs devDependencies vs peerDependencies, semver `^` vs `~` (implemented and tested), lockfiles, `npm ci`, npx, package resolution, CommonJS vs ES modules |
| 2_two.js | what a bundler does — a mini bundler built from scratch (dependency graph, transform, tree-shaking, code splitting, hashing) that really runs; how Vite works in dev vs build, HMR, Vite 8 + Rolldown + Oxc |
| 3_three.md | transpiling & browser targets & polyfills, ESLint vs Prettier (flat config), husky + lint-staged, env variables & modes, monorepos, CI with GitHub Actions, deploying an SPA |

Related: caching headers for hashed files in `22_HTTP_Networking/2`, code splitting in React in `21_React/7_Performance/3`,
project structure in `21_React/15_Architecture/1`.
