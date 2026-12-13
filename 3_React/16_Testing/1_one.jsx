// 16_Testing 1 — Why & what to test, Vitest + React Testing Library basics, queries, user-event
// Run the tests: `npm test` at the root of 21_React (tests are in 1_one.test.jsx next to this file)
// Docs: https://testing-library.com/docs/react-testing-library/intro | https://testing-library.com/docs/queries/about#priority | https://vitest.dev/guide

import { useState } from "react";

/* ============================================================
   WHY TEST
   - change code without fear (refactors, library upgrades)
   - catch regressions before users do
   - tests document how a component is supposed to behave

   KINDS OF TESTS ("testing trophy" — most value in integration)
   - static: TypeScript + ESLint (catch typos, wrong props) — cheapest
   - unit: one function/hook in isolation (formatPrice, a reducer, a zod schema)
   - integration: a component (or a few) rendered like the user sees it,
     with a mocked network -> MOST of your React tests
   - end-to-end (E2E): the real app in a real browser (Playwright, Cypress)
     -> few, for critical flows (login, checkout)
   ============================================================ */


/* ============================================================
   THE PHILOSOPHY OF REACT TESTING LIBRARY (RTL)

   "The more your tests resemble the way your software is used, the more
    confidence they can give you."

   Test BEHAVIOR, not IMPLEMENTATION:
   ✅ render the component, find things like a user (by role, label, text),
      interact (click, type), assert what the user SEES
   ❌ don't test state variables, internal functions, how many times a hook
      ran, CSS class names, component instance methods
   If you refactor useState -> useReducer and the UI behaves the same, the
   tests must still pass.
   ============================================================ */


/* ============================================================
   THE TOOLS
   - Vitest: the test RUNNER (describe / it / expect / vi mocks). Same API as
     Jest, uses your Vite config, very fast.
   - jsdom: a fake browser DOM in Node.
   - @testing-library/react: render(), screen, renderHook()
   - @testing-library/user-event: realistic interactions (typing fires
     keydown/keypress/input/keyup for each char, click fires pointer events...)
   - @testing-library/jest-dom: DOM matchers — toBeInTheDocument,
     toBeDisabled, toHaveValue, toHaveTextContent, toBeVisible...

   Anatomy (Arrange -> Act -> Assert):
       it("increments", async () => {
         const user = userEvent.setup();               // arrange
         render(<Counter />);
         await user.click(screen.getByRole("button", { name: /increment/i }));  // act
         expect(screen.getByText("Count: 1")).toBeInTheDocument();             // assert
       });
   ============================================================ */


/* ============================================================
   QUERIES — HOW TO FIND ELEMENTS

   Priority (use the first that works — it's also an accessibility check):
   1. getByRole("button", { name: /save/i })   buttons, links, headings, textbox,
                                                checkbox, combobox, dialog, alert...
   2. getByLabelText("Email")                   form fields (needs a <label>)
   3. getByPlaceholderText / getByText / getByDisplayValue
   4. getByAltText / getByTitle
   5. getByTestId("cart-total")                 last resort (data-testid)

   Variants:
   getBy...    returns the element or THROWS if missing (or if more than one)
   queryBy...  returns null if missing -> use to assert something is NOT there
   findBy...   returns a PROMISE, waits (default 1s) -> for things that appear
               after async work (await screen.findByText("Saved"))
   getAllBy / queryAllBy / findAllBy -> arrays

   screen.debug() prints the current DOM; screen.logTestingPlaygroundURL()
   suggests the best query.
   ============================================================ */


// ---------- components under test (see 1_one.test.jsx) ----------

export function Counter({ initial = 0, max = 3 }) {
  const [count, setCount] = useState(initial);
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount((c) => c + 1)} disabled={count >= max}>Increment</button>
      <button onClick={() => setCount(initial)}>Reset</button>
      {count >= max && <p role="alert">Max reached</p>}
    </div>
  );
}

export function LoginForm({ onSubmit }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!email.includes("@")) return setError("Enter a valid email");
    if (password.length < 8) return setError("Password must be at least 8 characters");
    setError("");
    onSubmit({ email, password });
  }

  return (
    <form onSubmit={handleSubmit} aria-label="login">
      <label htmlFor="email">Email</label>
      <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="password">Password</label>
      <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p role="alert">{error}</p>}
      <button type="submit">Log in</button>
    </form>
  );
}


/* ============================================================
   WHAT TO TEST IN A COMPONENT — CHECKLIST
   - renders the right thing for the given props (happy path)
   - user interactions change what's shown
   - edge cases: empty list, max reached, disabled states
   - validation errors show and clear
   - callbacks are called with the right arguments (vi.fn())
   - loading / error / success states for async components (2_two.jsx)
   Not worth it: snapshot tests of big trees (break on every change, nobody
   reads them), testing third-party libraries, trivial markup.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - Forgetting `await` before user.click/type -> assertions run too early.
   - getBy for something that should NOT exist -> it throws; use queryBy.
   - getBy for something that appears later -> use findBy (or waitFor).
   - Inputs without labels -> getByLabelText fails: fix the component
     (it's an accessibility bug), don't switch to testId.
   - fireEvent vs userEvent: prefer userEvent (realistic); fireEvent fires
     a single raw event.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What's the philosophy of React Testing Library?
   A: Test components the way users use them: find elements by role/label/
      text, interact, assert on visible output — not on implementation details.

   Q: getBy vs queryBy vs findBy?
   A: getBy throws if not found (sync), queryBy returns null (to assert
      absence), findBy returns a promise and waits for async elements.

   Q: Which query should you prefer?
   A: getByRole (with the accessible name), then getByLabelText; getByTestId
      only as a last resort.

   Q: Unit vs integration vs E2E tests?
   A: Unit tests one function/hook; integration renders components together
      with mocked network (most React tests); E2E runs the real app in a
      browser for critical flows.

   Q: Why userEvent over fireEvent?
   A: userEvent simulates full, realistic interactions (focus, key events per
      character, pointer events), catching bugs fireEvent would miss.
   ============================================================ */
