// Run with: node 2_two.js        (Node 18+, no npm install needed)
// 24_Build_Tools 2 — What a bundler does (a mini bundler built from scratch), tree-shaking, code splitting,
//                    content hashes, minification, source maps; how Vite works in dev vs build; HMR
// Docs: https://vite.dev/guide/why | https://vite.dev/blog/announcing-vite8 | https://developer.mozilla.org/en-US/docs/Glossary/Tree_shaking
// The demo writes a tiny ES-module app to a temp folder, builds its dependency graph, bundles it,
// finds unused exports (tree-shaking), emits a lazy chunk (code splitting), and RUNS the bundle.

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const vm = require("node:vm");

/* ============================================================
   WHY BUNDLERS EXIST
   You write hundreds of small modules (import/export) + npm packages + TS
   + JSX + CSS. Browsers need: plain JS they understand, few efficient
   requests, small files, cache-friendly names.
   A BUNDLER (Rolldown in Vite 8, webpack, esbuild, Turbopack in Next.js, Parcel):
   1. starts at the ENTRY (src/main.jsx) and follows every import ->
      DEPENDENCY GRAPH
   2. TRANSFORMS each file: TS -> JS, JSX -> jsx() calls, modern syntax for
      the target browsers, CSS/images/JSON imports (via plugins/loaders)
   3. TREE-SHAKES: drops exports nobody imports (works because ESM imports
      are static: 1_one.js)
   4. SPLITS into chunks: dynamic import() -> a separate file loaded on demand
   5. MINIFIES: remove whitespace/comments, shorten names
   6. HASHES file names by content: index-4f9a1c.js -> long-term caching
      (22_HTTP_Networking/2)
   7. writes SOURCE MAPS: map the minified code back to your original files
      so DevTools and error trackers show your real code
   ============================================================ */


// ---------------------------------------------------------------- the sample app (ES modules)
const project = fs.mkdtempSync(path.join(os.tmpdir(), "mini-app-"));
const files = {
  "main.js": `
import { formatPrice } from "./format.js";
import { cartTotal } from "./cart.js";
const items = [{ name: "Mango", price: 60, qty: 2 }, { name: "Kiwi", price: 45, qty: 1 }];
console.log("[app] total:", formatPrice(cartTotal(items)));
export async function openAdmin() {
  const admin = await import("./admin.js");   // dynamic import -> separate chunk
  return admin.render();
}`,
  "format.js": `
export function formatPrice(n) { return n.toFixed(2) + " EGP"; }
export function formatDate(d) { return new Date(d).toLocaleDateString(); }`, // never imported
  "cart.js": `
import { sum } from "./math.js";
export function cartTotal(items) { return sum(items.map((i) => i.price * i.qty)); }`,
  "math.js": `
export function sum(list) { return list.reduce((a, b) => a + b, 0); }
export function average(list) { return sum(list) / list.length; }`,            // never imported
  "admin.js": `
export function render() { return "[admin] heavy admin dashboard loaded on demand"; }`,
};
for (const [name, code] of Object.entries(files)) fs.writeFileSync(path.join(project, name), code.trim());


// ---------------------------------------------------------------- 1. parse each module: imports, exports
// (real bundlers use a parser that builds an AST; regexes are enough for this tiny subset)
function parseModule(file) {
  const code = fs.readFileSync(path.join(project, file), "utf8");
  const imports = [...code.matchAll(/import\s*\{([^}]+)\}\s*from\s*"(.+?)";/g)].map((m) => ({
    names: m[1].split(",").map((s) => s.trim()),
    from: path.normalize(m[2]),
  }));
  const dynamicImports = [...code.matchAll(/import\("(.+?)"\)/g)].map((m) => path.normalize(m[1]));
  const exports = [...code.matchAll(/export\s+(?:async\s+)?function\s+(\w+)/g)].map((m) => m[1]);
  return { file, code, imports, dynamicImports, exports };
}

// ---------------------------------------------------------------- 2. dependency graph (from the entry)
function buildGraph(entry) {
  const graph = new Map();
  const queue = [entry];
  while (queue.length) {
    const file = queue.shift();
    if (graph.has(file)) continue;
    const mod = parseModule(file);
    graph.set(file, mod);
    mod.imports.forEach((i) => queue.push(i.from)); // static imports only -> the MAIN chunk
  }
  return graph;
}

// ---------------------------------------------------------------- 3. transform ESM into functions the runtime can call
function transform(mod) {
  let code = mod.code
    .replace(/import\s*\{([^}]+)\}\s*from\s*"(.+?)";/g, (_, names, from) => `const {${names}} = __require("${path.normalize(from)}");`)
    .replace(/import\("(.+?)"\)/g, (_, from) => `__loadChunk("${path.normalize(from)}")`)
    .replace(/export\s+(async\s+)?function\s+(\w+)/g, (_, a, name) => `${a ?? ""}function ${name}`);
  code += "\n" + mod.exports.map((name) => `exports.${name} = ${name};`).join("\n");
  return `"${mod.file}": function (exports, __require, __loadChunk) {\n${code}\n}`;
}

// ---------------------------------------------------------------- 4. the bundle = runtime + module map
function bundle(graph, entry) {
  const modules = [...graph.values()].map(transform).join(",\n");
  return `(function (modules, chunks) {
  const cache = {};
  function __require(id) {                       // a tiny module runtime, like webpack's / Rolldown's
    if (cache[id]) return cache[id];
    const exports = (cache[id] = {});
    modules[id](exports, __require, __loadChunk);
    return exports;
  }
  async function __loadChunk(id) {               // in a browser: fetch the chunk file, then run it
    Object.assign(modules, chunks[id]());
    return __require(id);
  }
  return __require("${entry}");
})({\n${modules}\n}, __CHUNKS__);`;
}

const entry = "main.js";
const graph = buildGraph(entry);

console.log("--- 1. dependency graph from", entry, "---");
for (const mod of graph.values()) {
  console.log(`${mod.file.padEnd(10)} imports: ${mod.imports.map((i) => i.from).join(", ") || "-"}` +
    (mod.dynamicImports.length ? `   lazy: ${mod.dynamicImports.join(", ")}` : ""));
}

// ---------------------------------------------------------------- 5. tree-shaking analysis
const used = new Set();
for (const mod of graph.values()) mod.imports.forEach((i) => i.names.forEach((n) => used.add(`${i.from}:${n}`)));
console.log("\n--- 2. tree-shaking: exports nobody imports (a real bundler deletes them) ---");
for (const mod of graph.values()) {
  const unused = mod.exports.filter((e) => !used.has(`${mod.file}:${e}`) && mod.file !== entry);
  if (unused.length) console.log(`${mod.file}: ${unused.join(", ")}`);
}

// ---------------------------------------------------------------- 6. code splitting: the lazy chunk
const lazyFiles = [...graph.values()].flatMap((m) => m.dynamicImports);
const chunkSources = lazyFiles.map((file) => `"${file}": () => ({ ${transform(parseModule(file))} })`);
let output = bundle(graph, entry).replace("__CHUNKS__", `{ ${chunkSources.join(",\n")} }`);

// ---------------------------------------------------------------- 7. "minify" + content hash in the name
const minified = output.replace(/\/\/[^\n]*/g, "").replace(/\s+/g, " ");
const hash = crypto.createHash("sha256").update(minified).digest("hex").slice(0, 8);
const outName = `index-${hash}.js`;
console.log("\n--- 3. output ---");
console.log(`modules in main chunk: ${graph.size} | lazy chunks: ${lazyFiles.join(", ")}`);
console.log(`bundle: ${output.length} bytes -> "minified": ${minified.length} bytes -> ${outName}`);
console.log("change one character in any module and the hash (= the file name) changes -> safe year-long caching");

// ---------------------------------------------------------------- 8. run it like a browser would
console.log("\n--- 4. running the bundle ---");
const app = vm.runInNewContext(output, { console });
app.openAdmin().then((html) => {
  console.log(html);
  fs.rmSync(project, { recursive: true, force: true });
});


/* ============================================================
   HOW VITE WORKS
   DEV (npm run dev): NO full bundling of your code. The browser loads
   your files as native ES modules (<script type="module">), Vite
   transforms each file ON REQUEST (TS/JSX -> JS) -> the server starts
   instantly no matter how big the app is. npm dependencies are
   PRE-BUNDLED once (hundreds of lodash-es files -> one file).
   HMR (Hot Module Replacement): on save, only the changed module is
   re-sent and swapped in the running page; React Fast Refresh keeps
   component state.
   BUILD (npm run build): a real production bundle: tree-shaking, chunks,
   minification, hashes, CSS extraction -> dist/.
   Vite 8 (March 2026): Rolldown (a Rust bundler, Rollup-compatible plugin
   API) does BOTH dependency pre-bundling and the production build, and Oxc
   does parsing/transforming/minifying — replacing the old esbuild (dev) +
   Rollup (build) combination. Same config; vite.config `esbuild` options are
   deprecated in favor of `oxc`.
   Next.js uses Turbopack; older projects use webpack (CRA is deprecated).
   ============================================================ */


/* ============================================================
   IN YOUR OWN PROJECTS
   - npm run build prints each chunk and its size; vite-bundle-visualizer /
     rollup-plugin-visualizer show what's inside
   - code split by route: React.lazy(() => import("./pages/Admin")) (21_React/7_Performance/3)
   - import only what you use: import { debounce } from "lodash-es" (tree-shakable)
     not import _ from "lodash" (whole CommonJS library)
   - side effects: "sideEffects": false in a library's package.json lets
     bundlers drop unused files entirely
   - source maps in production: upload to Sentry, don't necessarily serve them publicly
   ============================================================ */


/* ============================================================
   GOTCHAS
   - CommonJS packages tree-shake poorly (dynamic require) -> prefer ESM builds.
   - Barrel files (index.js re-exporting everything) can pull in more than you
     think and slow dev servers (21_React/15_Architecture/1).
   - Dynamic import paths must be analyzable: import(`./pages/${name}.jsx`)
     works with a pattern, a fully dynamic string doesn't.
   - Dev works, build fails (or the opposite): dev skips full type checking
     and bundling — run npm run build (and tsc) in CI.
   - Huge "vendor" chunk: split heavy libraries used on one page only.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What does a bundler do?
   A: Builds a dependency graph from the entry, transforms files (TS, JSX,
      CSS), tree-shakes unused code, splits chunks for dynamic imports,
      minifies, adds content hashes and source maps.

   Q: What is tree-shaking and what does it need?
   A: Removing exports that are never imported. It relies on static ES
      module import/export (and side-effect-free modules).

   Q: What is code splitting?
   A: Emitting separate chunks for dynamically imported modules (routes,
      heavy components) loaded on demand, so the initial bundle is smaller.

   Q: Why is Vite's dev server fast?
   A: It serves source files as native ES modules and transforms them on
      demand instead of bundling the whole app first; dependencies are
      pre-bundled once, and HMR updates only changed modules.

   Q: What changed in Vite 8?
   A: Rolldown (Rust) replaced esbuild + Rollup as the single bundler for
      dev pre-bundling and production builds, with Oxc as the compiler.

   Q: Why content hashes in file names?
   A: The name changes only when the content changes, so assets can be
      cached for a year and new deploys are picked up immediately.
   ============================================================ */
