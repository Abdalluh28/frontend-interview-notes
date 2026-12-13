// Run with: node 6_six.js
// Modern features NOT in the book: ?. ?? ??= , Map/Set, WeakMap/WeakSet,
// structuredClone, ESM vs CommonJS, generators (basics only)

/* ============================================================
   1. OPTIONAL CHAINING ?.   (ES2020)

   a?.b     -> undefined if a is null/undefined, else a.b
   a?.[key] -> same for brackets
   fn?.()   -> calls only if fn is not null/undefined
   It SHORT-CIRCUITS: the rest of the chain is skipped.

   WATCH OUT: it only checks null/undefined. user?.name when user is 0
   or "" still reads the property.
   WATCH OUT: it hides bugs if overused. user?.profile?.name everywhere
   means you don't know which one should exist.
   WATCH OUT: obj?.fn() still throws if fn is missing: use obj.fn?.()
   ============================================================ */

console.log("--- 1. optional chaining ---");
{
    const user = { profile: { name: "abdo" }, greet() { return "hi"; } };
    const nobody = null;

    console.log(user.profile?.name, nobody?.profile.name); // abdo undefined  (short-circuit: no error on .name)
    console.log(user.settings?.["theme"]); // undefined
    console.log(user.greet?.(), user.missing?.()); // hi undefined

    try {
        user.missing();
    } catch (e) {
        console.log(e.name, "-", e.message); // TypeError - user.missing is not a function
    }
}

/* ============================================================
   2. ?? vs ||   (and ??= ||= &&=)

   a || b -> b if a is FALSY     (false, 0, "", NaN, null, undefined)
   a ?? b -> b if a is NULLISH   (only null, undefined)

   Use ?? for defaults where 0, "" or false are VALID values:
   quantity, price, page number, an empty search string, a boolean flag.

   WATCH OUT: mixing ?? with || or && without ( ) -> SyntaxError.
   a ?? b || c is invalid; write (a ?? b) || c.
   ??= assigns only if nullish, ||= if falsy, &&= if truthy.
   ============================================================ */

console.log("--- 2. ?? vs || ---");
{
    const settings = { volume: 0, name: "", darkMode: false, limit: null };
    console.log(settings.volume || 50, settings.volume ?? 50);       // 50 0
    console.log(settings.name || "anon", settings.name ?? "anon");   // anon (then an empty string)
    console.log(settings.darkMode || true, settings.darkMode ?? true); // true false
    console.log(settings.limit || 10, settings.limit ?? 10);         // 10 10

    try {
        eval("null ?? 1 || 2");
    } catch (e) {
        console.log(e.name); // SyntaxError
    }
    console.log((null ?? 1) || 2); // 1

    const opts = { retries: 0 };
    opts.retries ??= 3;  // stays 0
    opts.timeout ??= 1000;
    console.log(opts); // { retries: 0, timeout: 1000 }
}

/* ============================================================
   3. Map vs OBJECT

   Map:
   - keys of ANY type (objects, functions, NaN) without conversion
     (object keys are converted to STRINGS: obj[1] and obj["1"] are the same)
   - keeps INSERTION order, has .size, is ITERABLE
   - no prototype keys to clash with ("constructor", "__proto__")
   - better for frequent add/delete
   Object: fixed shape records, JSON (Map -> JSON.stringify gives {})

   WATCH OUT: map[key] = v does NOT use the Map, it sets a normal prop.
   Always map.set / map.get.
   WATCH OUT: object keys in a Map compare by REFERENCE:
   map.get({ id: 1 }) is undefined even if you set({ id: 1 }) before.
   ============================================================ */

console.log("--- 3. Map ---");
{
    const map = new Map();
    const keyObj = { id: 1 };
    map.set(1, "number one").set("1", "string one").set(keyObj, "an object");
    console.log(map.get(1), "|", map.get("1"), "|", map.size); // number one | string one | 3
    console.log(map.get({ id: 1 }), map.get(keyObj)); // undefined an object

    const obj = {};
    obj[1] = "a";
    obj["1"] = "b";
    obj[keyObj] = "c"; // key becomes "[object Object]"
    console.log(obj); // { '1': 'b', '[object Object]': 'c' }

    for (const [k, v] of new Map([["a", 1], ["b", 2]])) console.log(k, v); // a 1, b 2
    console.log(Object.fromEntries(new Map([["a", 1]])), new Map(Object.entries({ b: 2 })));
    // { a: 1 } Map(1) { 'b' => 2 }
    console.log(JSON.stringify(map)); // {}

    const notReally = new Map();
    notReally["x"] = 1;
    console.log(notReally.get("x"), notReally.size); // undefined 0
}

/* ============================================================
   4. Set

   Unique values (by SameValueZero: NaN equals NaN, objects by reference).
   add / has / delete / size, iterable in insertion order.
   has() is O(1) average vs array.includes O(n) -> use Set in
   DSA for "seen" checks.
   ============================================================ */

console.log("--- 4. Set ---");
{
    const s = new Set([1, 1, 2, NaN, NaN]);
    console.log(s, s.size, s.has(NaN)); // Set(3) { 1, 2, NaN } 3 true
    console.log([...new Set("hello")].join("")); // helo
    console.log(new Set([{ a: 1 }, { a: 1 }]).size); // 2 -> different references

    // intersection / difference (works everywhere)
    const a = new Set([1, 2, 3]), b = new Set([2, 3, 4]);
    console.log([...a].filter((x) => b.has(x)), [...a].filter((x) => !b.has(x))); // [ 2, 3 ] [ 1 ]
}

/* ============================================================
   5. WeakMap / WeakSet

   - keys must be OBJECTS (or non-registered symbols) -> else TypeError
   - keys are held WEAKLY: if nothing else references the key object,
     it can be garbage collected, and its entry disappears
   - NOT iterable, no .size, no .clear() -> because entries can vanish
     at any time (GC timing isn't predictable)

   Use cases: extra data about objects you don't own, without leaks:
   - cache results per object (e.g. per DOM node, per request object)
   - private data per instance (before #private fields)
   - WeakSet: "already visited" marks (circular deepClone!)

   WATCH OUT: a normal Map with DOM nodes as keys keeps removed nodes
   alive = MEMORY LEAK. WeakMap fixes that.
   ============================================================ */

console.log("--- 5. WeakMap / WeakSet ---");
{
    const cache = new WeakMap();
    function heavy(obj) {
        if (cache.has(obj)) return cache.get(obj) + " (cached)";
        const result = `computed for ${obj.id}`;
        cache.set(obj, result);
        return result;
    }
    const req = { id: 7 };
    console.log(heavy(req)); // computed for 7
    console.log(heavy(req)); // computed for 7 (cached)

    try {
        cache.set("str", 1);
    } catch (e) {
        console.log(e.name); // TypeError (Invalid value used as weak map key)
    }
    console.log(typeof cache.size, typeof cache.forEach); // undefined undefined
}

/* ============================================================
   6. COPYING: spread vs JSON vs structuredClone

                     spread    JSON.parse(JSON.stringify)   structuredClone
   depth             shallow   deep                         deep
   Date              shared    -> STRING                    Date
   Map / Set         shared    -> {}                        Map / Set
   undefined props   kept      DROPPED                      kept
   circular refs     ok        TypeError                    ok (preserved)
   functions         shared    DROPPED                      DataCloneError
   class instance    plain obj plain obj                    plain obj (prototype lost)

   structuredClone is a GLOBAL (browser + Node 17+), not a language feature.
   WATCH OUT: it THROWS on functions and DOM nodes (DataCloneError),
   and loses prototypes/getters.
   ============================================================ */

console.log("--- 6. structuredClone ---");
{
    const orig = { date: new Date(0), tags: new Set(["a"]), nested: { n: 1 }, u: undefined };
    orig.self = orig;

    const sc = structuredClone(orig);
    sc.nested.n = 2;
    console.log(orig.nested.n, sc.date instanceof Date, sc.tags.has("a"), sc.self === sc, "u" in sc);
    // 1 true true true true

    try {
        JSON.stringify(orig);
    } catch (e) {
        console.log(e.name); // TypeError (circular structure)
    }
    delete orig.self;
    const js = JSON.parse(JSON.stringify(orig));
    console.log(typeof js.date, js.tags, "u" in js); // string {} false

    try {
        structuredClone({ fn() {} });
    } catch (e) {
        console.log(e.name); // DataCloneError
    }
}

/* ============================================================
   7. ES MODULES vs COMMONJS   (theory, no code to run here)

                  ESM (import/export)          CommonJS (require/module.exports)
   loading        STATIC: imports are read     DYNAMIC: require() is a normal
                  before code runs, top level   function call, runs anywhere,
                  only                          at runtime
   sync/async     can load async (browser)     synchronous
   bindings       LIVE read-only bindings      a COPY of the exported value
                                               (for primitives)
   tree-shaking   YES (static -> bundler       hard (dynamic)
                  knows what's unused)
   top-level      allowed                      not allowed
   await
   this at top    undefined                    module.exports
   strict mode    always                       only with "use strict"
   where          browsers, modern Node        Node (older), many npm packages
                  ("type": "module" or .mjs)

   Dynamic import: import("./heavy.js") returns a PROMISE of the module.
   -> code splitting / lazy loading (React.lazy uses it).

   Interview one-liner: ESM is static, so tools can analyze it
   (tree-shaking), and its imports are live bindings. CommonJS is
   dynamic and copies values.
   ============================================================ */

/* ============================================================
   8. GENERATORS   [basics only, the rest is SKIP]

   function* returns an ITERATOR. Nothing runs until next().
   Each next() runs until the next yield and PAUSES there.
   next() returns { value, done }.
   Generators are LAZY (good for infinite sequences) and iterable
   (for...of, spread). for...of ignores the RETURN value.
   [SKIP] passing values into next(x), return()/throw(),
   async generators, generator-based async (replaced by async/await).
   ============================================================ */

console.log("--- 8. generators ---");
{
    function* count() {
        console.log("  started");
        yield 1;
        yield 2;
        return 3;
    }
    const it = count();      // nothing printed yet: lazy
    console.log(it.next());  //   started  then  { value: 1, done: false }
    console.log(it.next());  // { value: 2, done: false }
    console.log(it.next());  // { value: 3, done: true }
    console.log(it.next());  // { value: undefined, done: true }
    console.log([...count()]); //   started  then  [ 1, 2 ]  -> return value 3 is NOT included

    function* ids() {
        let id = 1;
        while (true) yield id++; // infinite, safe because lazy
    }
    const gen = ids();
    console.log(gen.next().value, gen.next().value); // 1 2
}
