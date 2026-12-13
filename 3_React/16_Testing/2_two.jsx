// 16_Testing 2 — Async components, mocking the network with MSW, providers (custom render), hooks, timers, mocks, E2E
// Run the tests: `npm test` at the root of 21_React (tests in 2_two.test.jsx, helper in test-utils.jsx)
// Docs: https://mswjs.io/docs | https://testing-library.com/docs/react-testing-library/api#renderhook | https://vitest.dev/api/vi

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/* ============================================================
   TESTING ASYNC UI
   - findBy* waits for an element to appear (loading -> data)
   - waitFor(() => expect(...)) retries an assertion until it passes
   - waitForElementToBeRemoved(() => screen.queryByText(/loading/i))
   Assert all three states: loading, success, error.
   ============================================================ */


/* ============================================================
   MOCKING THE NETWORK — MSW (Mock Service Worker)

   Don't mock fetch/axios or your API module. Mock at the NETWORK level:
   MSW intercepts real requests and answers with your handlers.
   -> your fetchers, API client, React Query setup are all exercised.

       import { http, HttpResponse } from "msw";
       import { setupServer } from "msw/node";

       const server = setupServer(
         http.get("/api/products", () => HttpResponse.json([{ id: 1, name: "Mango" }])),
       );
       beforeAll(() => server.listen());
       afterEach(() => server.resetHandlers());    // remove per-test overrides
       afterAll(() => server.close());

       // per-test override: simulate an error
       server.use(http.get("/api/products", () => new HttpResponse(null, { status: 500 })));

   The SAME handlers can power the browser during development
   (setupWorker from "msw/browser") when the backend isn't ready yet.
   ============================================================ */


/* ============================================================
   PROVIDERS IN TESTS — A CUSTOM render()
   Components that use React Query, the router, auth or a theme need their
   providers. Write ONE helper (test-utils.jsx) that wraps them, and give
   each test a FRESH QueryClient (no cache shared between tests) with
   retry: false (so error tests fail immediately).
   ============================================================ */


/* ============================================================
   OTHER TOOLS
   - renderHook(() => useCounter()) + act(() => result.current.increment())
     -> test custom hooks directly (when testing via a component is awkward)
   - vi.fn()                 mock function (callbacks)
   - vi.spyOn(obj, "method") watch/replace a method (console.error, Date.now)
   - vi.mock("./module")     replace a module (last resort; prefer MSW for APIs)
   - vi.useFakeTimers() + vi.advanceTimersByTime(ms) -> debounce, timeouts,
     intervals without waiting. With userEvent use:
       vi.useFakeTimers({ shouldAdvanceTime: true });
       const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
   ============================================================ */


// ---------- components & hooks under test ----------

export const API = "https://api.test";

async function getProducts() {
  const res = await fetch(`${API}/products`);
  if (!res.ok) throw new Error("Failed to load products");
  return res.json();
}

async function createProduct(product) {
  const res = await fetch(`${API}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product),
  });
  if (!res.ok) throw new Error("Failed to save");
  return res.json();
}

export function ProductList() {
  const queryClient = useQueryClient();
  const { data, isPending, error } = useQuery({ queryKey: ["products"], queryFn: getProducts });
  const add = useMutation({
    mutationFn: createProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });

  if (isPending) return <p>Loading products...</p>;
  if (error) return <p role="alert">{error.message}</p>;

  return (
    <div>
      {data.length === 0 ? (
        <p>No products yet</p>
      ) : (
        <ul>{data.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
      )}
      <button onClick={() => add.mutate({ name: "Kiwi" })} disabled={add.isPending}>Add Kiwi</button>
    </div>
  );
}

export function useCounter(initial = 0) {
  const [count, setCount] = useState(initial);
  return {
    count,
    increment: () => setCount((c) => c + 1),
    decrement: () => setCount((c) => c - 1),
  };
}

export function SearchBox({ onSearch, delay = 500 }) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (!text) return;
    const id = setTimeout(() => onSearch(text), delay); // debounced
    return () => clearTimeout(id);
  }, [text, delay, onSearch]);
  return <input aria-label="search" value={text} onChange={(e) => setText(e.target.value)} />;
}


/* ============================================================
   E2E WITH PLAYWRIGHT (outside this folder)
   npm init playwright@latest -> tests that open the real app in Chromium,
   Firefox, WebKit:
       test("user can log in", async ({ page }) => {
         await page.goto("/login");
         await page.getByLabel("Email").fill("abdo@azl.com");
         await page.getByRole("button", { name: "Log in" }).click();
         await expect(page.getByText("Welcome")).toBeVisible();
       });
   Same query style as RTL. Keep E2E for a handful of critical journeys;
   run them in CI against a test backend.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - One QueryClient shared across tests -> cached data leaks between tests.
   - React Query retries 3 times by default -> error tests time out. retry: false.
   - "not wrapped in act(...)" warning -> something updated after the test
     finished; await the final UI with findBy/waitFor.
   - Fake timers + userEvent -> the test hangs (timeout) unless you use
     shouldAdvanceTime: true AND pass advanceTimers to userEvent.setup.
   - Mocking your own fetchers with vi.mock -> you stop testing the real
     request/response code. Prefer MSW.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: How do you test a component that fetches data?
   A: Render it with real providers (fresh QueryClient), mock the network with
      MSW, assert the loading state, then await findBy for the data; override
      a handler to test the error state.

   Q: Why MSW instead of mocking fetch?
   A: It intercepts at the network level, so the real API client, fetchers and
      data layer run in the test; the same handlers work in the browser too.

   Q: How do you test a custom hook?
   A: renderHook(() => useX()) and act() for updates — or through a small
      component that uses it.

   Q: How do you test debounce or timers?
   A: vi.useFakeTimers() and advance time with vi.advanceTimersByTime.

   Q: What do you cover with E2E tests?
   A: A few critical user journeys (login, checkout) in a real browser with
      Playwright/Cypress; most behavior is covered by integration tests.
   ============================================================ */
