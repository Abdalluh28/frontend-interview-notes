// Custom render: wraps components with the providers they need.
// In a real project: src/test/test-utils.jsx, and import { render, screen } from it instead of RTL.
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity }, // fail fast; no garbage-collection timers in tests
      mutations: { retry: false },
    },
  });
}

export function renderWithProviders(ui, { queryClient = createTestQueryClient(), ...options } = {}) {
  function Wrapper({ children }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    // add here: <MemoryRouter>, <AuthProvider>, <ThemeProvider>... (same order as the app)
  }
  return { queryClient, ...render(ui, { wrapper: Wrapper, ...options }) };
}

export * from "@testing-library/react"; // so tests can import everything from one place
