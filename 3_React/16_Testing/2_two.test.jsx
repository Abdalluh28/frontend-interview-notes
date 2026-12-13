// Run: npm test  (at the root of 21_React)   |   only this file: npx vitest 16_Testing/2_two
import { describe, it, expect, vi, beforeAll, afterEach, afterAll } from "vitest";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { renderWithProviders, screen, renderHook, act, waitForElementToBeRemoved, render } from "./test-utils.jsx";
import { ProductList, useCounter, SearchBox, API } from "./2_two.jsx";

// ---------- MSW: a fake backend for the whole file ----------
let products = [];
const handlers = [
  http.get(`${API}/products`, () => HttpResponse.json(products)),
  http.post(`${API}/products`, async ({ request }) => {
    const body = await request.json();
    const product = { id: products.length + 1, ...body };
    products = [...products, product];
    return HttpResponse.json(product, { status: 201 });
  }),
];
const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: "error" })); // fail on requests we forgot to mock
afterEach(() => {
  server.resetHandlers(); // drop per-test overrides
  products = [{ id: 1, name: "Mango" }, { id: 2, name: "Apples" }];
});
afterAll(() => server.close());
products = [{ id: 1, name: "Mango" }, { id: 2, name: "Apples" }];

describe("ProductList (React Query + MSW)", () => {
  it("shows a loading state, then the products", async () => {
    renderWithProviders(<ProductList />);

    expect(screen.getByText(/loading products/i)).toBeInTheDocument();
    expect(await screen.findByText("Mango")).toBeInTheDocument(); // findBy waits
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("shows an empty state", async () => {
    server.use(http.get(`${API}/products`, () => HttpResponse.json([]))); // override for this test only
    renderWithProviders(<ProductList />);
    expect(await screen.findByText(/no products yet/i)).toBeInTheDocument();
  });

  it("shows an error when the request fails", async () => {
    server.use(http.get(`${API}/products`, () => new HttpResponse(null, { status: 500 })));
    renderWithProviders(<ProductList />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Failed to load products");
  });

  it("adds a product and refetches the list", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductList />);
    await waitForElementToBeRemoved(() => screen.queryByText(/loading products/i));

    await user.click(screen.getByRole("button", { name: /add kiwi/i }));

    expect(await screen.findByText("Kiwi")).toBeInTheDocument(); // came from the refetch after invalidation
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});

describe("useCounter (renderHook)", () => {
  it("increments and decrements", () => {
    const { result } = renderHook(() => useCounter(5));
    expect(result.current.count).toBe(5);

    act(() => result.current.increment()); // state updates must be wrapped in act
    act(() => result.current.increment());
    act(() => result.current.decrement());

    expect(result.current.count).toBe(6);
  });
});

describe("SearchBox (fake timers)", () => {
  it("calls onSearch once, after the user stops typing", async () => {
    // shouldAdvanceTime: fake timers still tick with real time, so user-event's own
    // small internal delays don't hang; we jump ahead manually for the debounce.
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
    const onSearch = vi.fn();
    render(<SearchBox onSearch={onSearch} delay={500} />);

    await user.type(screen.getByRole("textbox", { name: /search/i }), "react");
    expect(onSearch).not.toHaveBeenCalled(); // still inside the debounce window

    act(() => vi.advanceTimersByTime(500));

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("react");
    vi.useRealTimers();
  });
});
