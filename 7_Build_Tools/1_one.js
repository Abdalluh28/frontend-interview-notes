// Run with: node 1_one.js        (Node 18+, no npm install needed)
// 24_Build_Tools 1 — npm and package.json: scripts, dependency types, semver (^ vs ~), lockfiles, npm ci, npx,
//                    how Node finds packages, CommonJS vs ES modules
// Docs: https://docs.npmjs.com/cli/configuring-npm/package-json | https://semver.org | https://nodejs.org/api/esm.html
// The demo implements ^ and ~ range matching so you can see exactly which versions each one accepts.

/* ============================================================
   WHAT npm IS
   - a REGISTRY (npmjs.com) of packages
   - a CLI (npm install, npm run ...) that downloads them into node_modules
   - package.json: your project's manifest
   Alternatives with the same idea: pnpm (fast, saves disk with a shared
   store; common in monorepos), yarn, bun. One per project — don't mix
   lockfiles.
   ============================================================ */


/* ============================================================
   package.json — THE IMPORTANT FIELDS
   {
     "name": "react-notes",
     "private": true,                    never publish it by accident
     "type": "module",                   .js files are ES modules (import/export)
     "scripts": {                        npm run <name>
       "dev": "vite",
       "build": "tsc -b && vite build",  && = run the second only if the first succeeds
       "test": "vitest",
       "lint": "eslint ."
     },
     "dependencies":     { "react": "^19.3.0" },      needed at RUNTIME (shipped in the app)
     "devDependencies":  { "vite": "^8.4.0" },        only for building/testing (bundler, TS, ESLint, types)
     "peerDependencies": { "react": ">=18" },         for LIBRARIES: "I need react, but the APP provides it"
     "engines": { "node": ">=22" }
   }
   For a frontend app the split matters less (the bundler only includes what
   you import), but it matters for Node servers (npm ci --omit=dev) and libraries.
   `npm run build` finds binaries in node_modules/.bin — that's why "vite"
   works in scripts without a global install.
   ============================================================ */


/* ============================================================
   SEMVER — MAJOR.MINOR.PATCH   (e.g. 19.3.1)
   MAJOR  breaking changes        19 -> 20 may break your code
   MINOR  new features, compatible
   PATCH  bug fixes, compatible
   0.x.y  "unstable": any minor (0.3 -> 0.4) may break
   Ranges in package.json:
     "19.3.1"   exactly this version
     "^19.3.1"  same MAJOR: >=19.3.1 <20.0.0       (npm's default)
     "~19.3.1"  same MAJOR.MINOR: >=19.3.1 <19.4.0  (patches only)
     "*" / "latest"  anything (dangerous)
     ">=18"     at least 18
   ⚠ for 0.x: "^0.3.2" means >=0.3.2 <0.4.0 (caret is stricter below 1.0)
   ============================================================ */

function parse(v) {
  const [major, minor, patch] = v.split(".").map(Number);
  return { major, minor, patch };
}
function compare(a, b) {
  return a.major - b.major || a.minor - b.minor || a.patch - b.patch;
}
function satisfies(version, range) {
  const v = parse(version);
  if (/^\d/.test(range)) return compare(v, parse(range)) === 0;         // exact
  const base = parse(range.slice(1));
  if (compare(v, base) < 0) return false;                              // must be >= base
  if (range[0] === "~") return v.major === base.major && v.minor === base.minor;
  if (range[0] === "^") {
    if (base.major > 0) return v.major === base.major;                 // ^19.3.1 -> 19.x.x
    if (base.minor > 0) return v.major === 0 && v.minor === base.minor; // ^0.3.2 -> 0.3.x
    return compare(v, base) === 0;                                     // ^0.0.3 -> exactly 0.0.3
  }
  throw new Error("unsupported range " + range);
}

console.log("--- which versions does each range accept? ---");
const available = ["19.3.0", "19.3.1", "19.3.5", "19.4.0", "19.9.2", "20.0.0"];
for (const range of ["19.3.1", "~19.3.1", "^19.3.1"]) {
  console.log(range.padEnd(9), "->", available.filter((v) => satisfies(v, range)).join(", "));
}
const zeroVersions = ["0.3.2", "0.3.9", "0.4.0", "1.0.0"];
console.log("^0.3.2".padEnd(9), "->", zeroVersions.filter((v) => satisfies(v, "^0.3.2")).join(", "), "  (caret is stricter for 0.x)");


/* ============================================================
   LOCKFILES — package-lock.json (pnpm-lock.yaml, yarn.lock)
   package.json says "^19.3.1" = a RANGE. Without a lockfile, installing
   today and next month could give different versions -> "works on my
   machine". The lockfile records the EXACT version (and hash) of EVERY
   package in the tree, including dependencies of dependencies.
   - COMMIT it to git
   - npm install   resolves ranges, may UPDATE the lockfile (when you add/upgrade)
   - npm ci        installs EXACTLY the lockfile, deletes node_modules first,
                   fails if package.json and the lockfile disagree -> use in CI/deploys
   - never commit node_modules (it's rebuilt from the lockfile)
   Upgrading: npm outdated (see what's old) -> npm update (within ranges) ->
   npm install pkg@latest (new major: read the changelog/migration guide)
   ============================================================ */


/* ============================================================
   npx — run a package's binary without installing it globally
     npx create-vite@latest my-app      scaffolding
     npx tsc --noEmit                   use the project's local TypeScript
   npm uninstall pkg · npm ls react (who depends on what) · npm audit (known vulnerabilities)
   ============================================================ */


/* ============================================================
   HOW NODE / BUNDLERS FIND A PACKAGE: import "react"
   A bare name (not ./ or /) is looked up in node_modules folders,
   starting next to the importing file and walking UP the parent folders.
   (That's why 21_React keeps one package.json at its root: every
    folder inside can find the packages.)
   Inside the package, package.json "exports" (or "main"/"module") says
   which file to load.
   ============================================================ */
console.log("\n--- where Node looks for packages imported from this file ---");
console.log(module.paths.slice(0, 4).join("\n"), "\n...");


/* ============================================================
   CommonJS vs ES MODULES
   CommonJS (CJS) — Node's original system:
       const fs = require("fs");        module.exports = { add };
     synchronous, resolved at RUNTIME, require() can be anywhere (even in an if)
   ES Modules (ESM) — the JavaScript standard (browsers + Node + bundlers):
       import { add } from "./math.js";  export function add() {}
     STATIC: imports are at the top level and known before running ->
     bundlers can analyze them -> TREE-SHAKING (2_two.js)
     import() is the dynamic, async version -> CODE SPLITTING
     top-level await, file extensions required in Node ("./math.js")
   Which one a file uses: .mjs = ESM, .cjs = CJS, .js = depends on
   "type" in the nearest package.json ("module" -> ESM).
   New code: ESM everywhere. You'll still meet CJS in older Node code/config files.
   ============================================================ */
console.log("\n--- this file is CommonJS (no \"type\": \"module\" next to it): ---");
console.log("typeof require =", typeof require, "| typeof module.exports =", typeof module.exports);
import("node:path").then((path) => {
  console.log("dynamic import() works in CJS too (async):", path.join("a", "b"));
});


/* ============================================================
   GOTCHAS
   - Deleting the lockfile "to fix things" upgrades dozens of packages at once.
   - npm install in CI -> different versions than local; use npm ci.
   - A tool put in "dependencies" vs "devDependencies" matters for servers
     and libraries (prod installs skip devDependencies).
   - Mixing package managers (package-lock.json AND pnpm-lock.yaml).
   - "Cannot use import statement outside a module" -> the file is treated
     as CJS: set "type": "module" or rename to .mjs.
   - ^0.x ranges are narrower than you think.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: dependencies vs devDependencies vs peerDependencies?
   A: dependencies are needed at runtime; devDependencies only for
      building/testing; peerDependencies are required from the host app
      (libraries declaring react as a peer).

   Q: ^ vs ~ in versions?
   A: ^1.2.3 allows minor and patch updates (<2.0.0); ~1.2.3 allows only
      patch updates (<1.3.0). Caret is stricter for 0.x versions.

   Q: What is package-lock.json for? npm install vs npm ci?
   A: It pins the exact versions of the whole dependency tree for
      reproducible installs. npm ci installs exactly the lockfile (clean,
      strict, for CI); npm install resolves ranges and can update it.

   Q: CommonJS vs ES modules?
   A: CJS uses require/module.exports, synchronous and dynamic; ESM uses
      static import/export (enables tree-shaking), plus async import() for
      code splitting. ESM is the standard.
   ============================================================ */
