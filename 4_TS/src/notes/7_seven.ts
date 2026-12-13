// 19_TS 7 — Classes in TS, modules & type-only imports, declaration files (.d.ts), tsconfig essentials
// Check: `npx tsc -b` in 19_TS. Lines marked @ts-expect-error MUST error.
// Docs: https://www.typescriptlang.org/docs/handbook/2/classes.html | https://www.typescriptlang.org/docs/handbook/2/modules.html | https://www.typescriptlang.org/tsconfig/
// (rewritten from src/notes/_original/1_one.ts)

/* ============================================================
   CLASSES

   TS adds to JS classes:
   - property declarations with types
   - access modifiers (COMPILE-TIME only):
       public     default, accessible everywhere
       private    only inside this class
       protected  this class + subclasses
     JS's own `#field` is TRULY private at runtime (prefer it for real privacy)
   - readonly properties
   - abstract classes/methods (can't be instantiated, subclasses implement)
   - implements: the class promises to match an interface (checked)
   ============================================================ */

export interface Shape {
  area(): number;
}

export abstract class Base implements Shape {
  protected readonly createdAt = new Date();
  abstract area(): number;               // subclasses must implement
  describe() {
    return `${this.constructor.name} with area ${this.area().toFixed(2)}`;
  }
}

export class Circle extends Base {
  private radius: number;                // only inside Circle
  #secret = "runtime-private";           // JS private field (really hidden at runtime)

  constructor(radius: number) {
    super();
    this.radius = radius;
  }

  area() {
    return Math.PI * this.radius ** 2;
  }

  get diameter() {
    return this.radius * 2 + this.#secret.length * 0;
  }
}

export const c = new Circle(2);
c.describe();
// @ts-expect-error — Property 'radius' is private and only accessible within class 'Circle'
c.radius;
// @ts-expect-error — Cannot create an instance of an abstract class
new Base();

/* PARAMETER PROPERTIES — a TS shortcut you'll see in Angular/NestJS code:
       class User { constructor(public name: string, private age: number) {} }
   declares + assigns in one line. It GENERATES JS code, so it's forbidden
   here by "erasableSyntaxOnly" (2_two.ts) — write the fields explicitly. */

// In React apps you rarely write classes (function components + hooks);
// you meet them in error types, services, Angular, NestJS, libraries:
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}


/* ============================================================
   MODULES & TYPE-ONLY IMPORTS

   Every file with import/export is a module (its own scope).
       export type User = {...}               export a type
       import type { User } from "./types";   import ONLY a type (removed from JS output)
       import { type User, fetchUser } from "./api";  mixed

   This project has "verbatimModuleSyntax": true: imports that are only
   used as types MUST use `import type`, so tools can delete them without
   analyzing the whole program (same idea as erasableSyntaxOnly).
   ============================================================ */


/* ============================================================
   DECLARATION FILES (.d.ts) & declare

   A .d.ts file contains ONLY types (no runtime code). It describes JS that
   exists somewhere else.
   - libraries ship them (react has @types/react; many packages include
     their own "types")
   - a JS library without types: install @types/name, or write your own:
         // src/types/legacy-lib.d.ts
         declare module "legacy-lib" {
           export function formatMoney(value: number): string;
         }
   - global things injected at runtime (a script tag, window.config):
         declare global {
           interface Window { appConfig: { apiUrl: string } }
         }
     (interface MERGING in action — 2_two.ts)
   - import non-code files: `declare module "*.svg" { const src: string; export default src; }`
     (Vite already provides these via "types": ["vite/client"])
   ============================================================ */

declare global {
  interface Window {
    appVersion?: string; // now window.appVersion is typed everywhere
  }
}
export const version = window.appVersion ?? "dev";


/* ============================================================
   tsconfig.json ESSENTIALS (see this project's tsconfig.app.json)

   strict                  ON by default in TS 6; enables strictNullChecks,
                           noImplicitAny, strictFunctionTypes... keep it on
   target                  JS version emitted (es2023 here)
   lib                     built-in types available (ES2023, DOM)
   module / moduleResolution  how imports are written/resolved ("bundler" for Vite)
   noEmit                  only type-check; Vite does the bundling
   jsx                     "react-jsx" for React 17+ JSX transform
   noUnusedLocals/Parameters  errors on unused code (this project: on)
   noUncheckedIndexedAccess   arr[i] is T | undefined (safer, recommended)
   erasableSyntaxOnly      forbid TS syntax that emits JS (enum, namespace,
                           parameter properties)
   verbatimModuleSyntax    require `import type` for type-only imports
   paths / baseUrl         import aliases like "@/components/Button"
   skipLibCheck            don't type-check node_modules .d.ts files (faster)
   Project references (tsconfig.json "references") split app and node configs.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - private/protected disappear at runtime; use #fields for real privacy.
   - `this` loses its binding when passing methods as callbacks
     (onClick={obj.method}) -> use arrow functions or .bind.
   - A missing @types package -> "Could not find a declaration file for
     module" -> install @types/x or add a declare module.
   - declare only describes; if the thing doesn't exist at runtime, it
     crashes anyway.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: public vs private vs protected vs #private?
   A: public is the default; private only inside the class; protected also
      in subclasses — all compile-time only. #fields are enforced at runtime.

   Q: abstract class vs interface?
   A: An interface is only a type contract (no code). An abstract class can
      contain shared implementation and abstract members subclasses must
      implement; it exists at runtime.

   Q: What is a .d.ts file?
   A: A types-only file describing code that exists elsewhere (JS libraries,
      globals); `declare` adds types without generating code.

   Q: Why `import type`?
   A: It guarantees the import is erased from the JS output (no runtime
      import of a types-only module); required with verbatimModuleSyntax.

   Q: Which tsconfig options matter most?
   A: strict (always on), target/lib, module/moduleResolution, noEmit for
      bundler projects, paths for aliases, and noUncheckedIndexedAccess for
      extra safety.
   ============================================================ */
