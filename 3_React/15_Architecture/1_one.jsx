// 15_Architecture 1 — Project structure: by type vs by feature, folder anatomy, import rules, naming
// Docs: https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md | https://feature-sliced.design
// (mostly concepts: no demo to run in this file)
// (merged with 16_UDKJS/7_javascript_info/3_architecture)

/* ============================================================
   WHY STRUCTURE MATTERS

   Small app: anything works. Big app (an ERP, an e-commerce dashboard):
   - where does this code go? where do I find X?
   - changing one feature shouldn't break three others
   - new team members (or AI agents) should guess the right place
   There's no single "correct" structure; there are conventions that scale.
   ============================================================ */


/* ============================================================
   THINK IN LAYERS FIRST: "WHICH LAYER IS RESPONSIBLE FOR THIS?"

   Frontend architecture = the decisions that keep an app understandable,
   maintainable and scalable. A LAYER is a group of code with ONE responsibility:

   UI               shows information, takes user input. Knows nothing about
                    business rules: "the button was clicked", that's all.
   Business logic   the rules that make YOUR app unique:
                      invoice total = price * qty + tax - discount + shipping
                      free shipping if total > 100
                    -> plain functions/hooks (calculateTotal, canCancelOrder),
                       testable without rendering anything
   Data layer       how data is fetched/stored: getProducts(), addUser()
                    -> no JSX, no CSS, just data (services + query hooks: 2_two.jsx)
   Infrastructure   supports everything, implements no feature itself:
                    the HTTP client with interceptors, auth token handling,
                    error reporting, logging, i18n setup
   External services  what you depend on but don't control: the backend
                    API, payment gateway, maps, analytics

   Features (below) organize code by BUSINESS CAPABILITY; layers organize
   responsibilities INSIDE each feature (its api/, components/, hooks/, utils/).
   ============================================================ */


/* ============================================================
   OPTION 1: GROUP BY TYPE (small apps, tutorials)

   src/
   ├── components/   Button, Navbar, ProductCard, OrderTable, LoginForm...
   ├── hooks/        useAuth, useProducts, useDebounce...
   ├── pages/
   ├── services/     api calls
   ├── context/
   └── utils/

   Problem as it grows: one feature (orders) is spread over 6 folders;
   components/ ends up with 150 unrelated files.
   ============================================================ */


/* ============================================================
   OPTION 2: GROUP BY FEATURE (recommended for real apps)

   src/
   ├── app/                    app-wide wiring
   │   ├── main.jsx            entry: createRoot
   │   ├── App.jsx             providers + router
   │   ├── router.jsx          route tree (lazy pages)
   │   └── providers/          QueryClientProvider, AuthProvider, ThemeProvider...
   │
   ├── features/               one folder per business domain
   │   ├── auth/
   │   ├── products/
   │   │   ├── api/            products.api.js (fetchers), products.queries.js (keys, queryOptions, hooks)
   │   │   ├── components/     ProductTable, ProductForm, ProductFilters
   │   │   ├── hooks/          useProductFilters
   │   │   ├── schemas.js      zod schemas
   │   │   ├── utils.js        formatPrice...
   │   │   ├── types.ts        (TS projects)
   │   │   └── index.js        PUBLIC API of the feature (what others may import)
   │   ├── orders/
   │   └── inventory/
   │
   ├── pages/  (or routes/)    thin: compose features for a URL, no business logic
   │   ├── ProductsPage.jsx
   │   └── OrderDetailsPage.jsx
   │
   ├── shared/  (or components/, lib/)   reusable, feature-agnostic
   │   ├── ui/                 Button, Modal, Input, Table, Spinner (or shadcn/ui components)
   │   ├── hooks/              useDebounce, useOutsideClick, useLocalStorageState
   │   ├── lib/                apiClient, queryClient, dayjs setup
   │   └── utils/              formatCurrency, cn()
   │
   ├── assets/
   └── styles/

   Benefits:
   - everything about "orders" is in one folder -> easy to find, change, delete
   - features can be owned by different people
   - easy to lazy-load a whole feature
   ============================================================ */


/* ============================================================
   IMPORT RULES (keep dependencies flowing ONE way)

       app  ->  pages  ->  features  ->  shared
   - shared NEVER imports from features (it must stay generic)
   - features don't reach into each other's internals:
       import { ProductPicker } from "@/features/products";              ✅ public API
       import ProductPicker from "@/features/products/components/Picker"; ❌ internals
     If two features need the same thing, move it to shared/ or compose them
     in a page.
   - the feature's index.js re-exports only what others are allowed to use.
     (Big barrel files that re-export EVERYTHING can slow dev builds and hurt
      tree-shaking — keep them small, or skip them.)
   You can enforce these rules with ESLint (eslint-plugin-boundaries,
   import/no-restricted-paths).
   ============================================================ */


/* ============================================================
   ABSOLUTE IMPORTS — no more ../../../../

   vite.config.js:
       import path from "node:path";
       export default defineConfig({
         resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
       });

   jsconfig.json / tsconfig.json (so the editor understands it):
       { "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["src/*"] } } }

   import { Button } from "@/shared/ui/Button";
   ============================================================ */


/* ============================================================
   COLOCATION — keep things close to where they're used

   - a component used by ONE feature lives in that feature, not in shared/
   - its styles, tests, small hooks next to it:
       ProductTable/
         ProductTable.jsx
         ProductTable.test.jsx
         useProductTable.js
   - promote to shared/ only when a SECOND feature needs it (not "maybe one day")
   ============================================================ */


/* ============================================================
   NAMING CONVENTIONS (pick, write down, keep consistent)
   - components: PascalCase file + component name (ProductCard.jsx)
   - hooks: useCamelCase (useProducts.js)
   - utilities/services: camelCase (formatPrice.js, products.api.js)
   - one main component per file; small private sub-components in the same
     file are fine
   - event props `onX`, handlers `handleX`; booleans `isX` / `hasX` / `canX`
   - constants UPPER_SNAKE (API_URL, PAGE_SIZE)
   ============================================================ */


/* ============================================================
   4 KINDS OF COMPONENTS (each one handles ONE responsibility)

   1. APP components — wire the application together
      App.jsx, providers (QueryProvider, AuthProvider), AppRouter      -> app/
   2. LAYOUT components — organize pages, no business logic
      DashboardLayout (sidebar + header + <Outlet/>), AuthLayout       -> app/ or shared/layouts
   3. FEATURE components — belong to ONE feature
      CustomerTable, ProductList, OrderFilters                         -> features/<name>/components
      Rule: if you DELETE the feature, its components are deleted with it.
      They use hooks (queries, mutations, stores), handle events, pass data down.
   4. SHARED UI components — reused by many features, know NO business logic
      Button, Input, Modal, Table, Spinner (or shadcn/ui)              -> shared/ui
      Receive props, render, call callbacks -> easy to reuse and test
      (and to show in Storybook)

   Pages/route components sit between them: read URL params, compose
   features, choose the layout. Logic that grows goes into custom hooks
   (useOrderFilters) or business-logic functions, not into JSX.

   Example flow for one screen:
     DashboardLayout
       └── OrdersPage                     (reads ?status= from the URL)
             └── OrdersFeature            (useOrders(filters), useCancelOrder())
                   ├── OrderFilters       (shared/feature UI: value, onChange)
                   ├── OrdersTable        (orders, onCancel)
                   └── Pagination         (shared UI: page, totalPages, onPageChange)
   ============================================================ */


/* ============================================================
   GOTCHAS
   - shared/ turning into a dumping ground -> if it knows about "orders",
     it's not shared.
   - Circular imports between features (A imports B imports A) -> undefined
     values at runtime. Move the common piece down to shared/.
   - Over-engineering a 5-page app with 8 layers. Start simple, move to
     features when the type-folders get crowded.
   - Business logic inside page components -> hard to reuse/test.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: How do you structure a large React app?
   A: By feature: app/ for wiring (providers, router), features/ for business
      domains each with its api, components, hooks and schemas, pages/ to
      compose features per route, and shared/ for generic UI, hooks and libs.

   Q: Why feature-based over type-based folders?
   A: Related code lives together, features are easier to change, delete,
      lazy-load and own; type folders grow into huge unrelated lists.

   Q: What are the import rules?
   A: Dependencies flow app -> pages -> features -> shared. Shared never
      imports features; features use each other only through public index files.

   Q: What layers does a frontend app have?
   A: UI, business logic (the app's rules), data access, infrastructure
      (HTTP client, auth, logging) and external services. Each piece of code
      should belong to exactly one.

   Q: What kinds of components are there?
   A: App (wiring/providers), Layout (page structure), Feature (owned by one
      feature) and Shared UI (generic, no business logic).

   Q: What is colocation?
   A: Keeping code (styles, tests, hooks) next to where it's used and only
      moving it to shared when a second consumer appears.
   ============================================================ */

export {};
