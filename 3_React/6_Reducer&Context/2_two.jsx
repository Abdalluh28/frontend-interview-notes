// Try it: paste a component into 0_playground/src/App.jsx
// 6_Reducer&Context 2 — Context API: solving prop drilling
// Docs: https://react.dev/learn/passing-data-deeply-with-context | https://react.dev/reference/react/useContext

import { createContext, useContext, useState } from "react";

/* ============================================================
   THE PROBLEM: PROP DRILLING

   App (has `user`) -> Layout -> Sidebar -> Menu -> Avatar (needs `user`)
   Layout, Sidebar and Menu don't need `user` but must pass it down.
   - noisy, hard to refactor, every middle component depends on it.

   First try COMPOSITION (1_Fundamentals/2): render <Avatar user={user} />
   in App and pass it as children. If many distant components need the
   data -> Context.
   ============================================================ */


/* ============================================================
   CONTEXT: 3 STEPS

   1. CREATE:   const ThemeContext = createContext(defaultValue);
   2. PROVIDE:  <ThemeContext value={theme}> ... </ThemeContext>        (React 19)
                <ThemeContext.Provider value={theme}> ... </...>       (React 18, still works)
   3. CONSUME:  const theme = useContext(ThemeContext);   // in any descendant

   - useContext returns the value of the CLOSEST provider above the component.
   - No provider above -> you get the defaultValue from createContext.
   - When the provider's value changes, EVERY component that consumes that
     context re-renders (3_three.jsx explains the cost).
   - Context is a way to PASS data (dependency injection), not a state
     manager. The state still lives in useState/useReducer in the provider.
   - Providers can be nested and overridden: an inner provider wins.
   ============================================================ */

const ThemeContext = createContext("light");

function Button({ children }) {
  const theme = useContext(ThemeContext);
  const style =
    theme === "dark" ? { background: "#222", color: "#fff" } : { background: "#eee", color: "#000" };
  return <button style={style}>{children}</button>;
}

function Toolbar() {
  // doesn't know anything about the theme -> no drilling
  return (
    <div>
      <Button>Save</Button>
      <Button>Cancel</Button>
    </div>
  );
}

export function ThemeDemo() {
  const [theme, setTheme] = useState("light");

  return (
    <ThemeContext value={theme}>
      <Toolbar />
      <ThemeContext value="dark">
        <Button>Always dark</Button> {/* closest provider wins */}
      </ThemeContext>
      <button onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}>toggle</button>
    </ThemeContext>
  );
}


/* ============================================================
   THE PATTERN USED IN REAL APPS: PROVIDER COMPONENT + CUSTOM HOOK

   Put the context, its state and its consumer hook in ONE file:
   - XProvider component owns the state and renders the provider
   - useX() hook reads it and throws if used outside the provider
   - the context object itself is not exported -> one way in, one way out

   Typical contexts: auth/current user, theme, language/i18n, toast
   notifications, a feature's shared state (cart, filters).
   ============================================================ */

const AuthContext = createContext(undefined); // undefined -> lets us detect "no provider"

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  function login(name) {
    setUser({ name }); // real app: call the API, store the token...
  }
  function logout() {
    setUser(null);
  }

  return <AuthContext value={{ user, isAuthenticated: !!user, login, logout }}>{children}</AuthContext>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}

function UserMenu() {
  const { user, isAuthenticated, login, logout } = useAuth();
  return isAuthenticated ? (
    <p>Hi {user.name} <button onClick={logout}>Logout</button></p>
  ) : (
    <button onClick={() => login("Abdo")}>Login</button>
  );
}

export function AuthDemo() {
  return (
    <AuthProvider>
      <UserMenu />
    </AuthProvider>
  );
}


/* ============================================================
   React 19: use(Context)

   const theme = use(ThemeContext);
   Same as useContext, but `use` CAN be called inside if / loops
   (the only hook allowed to be conditional).
   ============================================================ */


/* ============================================================
   GOTCHAS
   - Consuming a context with no provider above -> silently gets the default
     value. The custom-hook check makes this an obvious error.
   - The provider must be ABOVE the component that calls useContext; a
     component can't read the provider it renders itself.
   - Putting everything in one giant AppContext -> every change re-renders
     everything (3_three.jsx).
   - Context is not a replacement for props: for 1–2 levels, just pass props.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: What problem does Context solve?
   A: Prop drilling — passing data through many components that don't need
      it. Any descendant can read the value directly.

   Q: How does a component find the context value?
   A: useContext walks up the tree to the closest provider of that context;
      without one it gets the default value from createContext.

   Q: Is Context a state management tool?
   A: No, it's a transport mechanism. State lives in useState/useReducer in
      the provider; context only delivers it down the tree.

   Q: Why wrap useContext in a custom hook?
   A: Cleaner imports, the context stays private, and it can throw a clear
      error when used outside the provider.

   Q: What changed for Context in React 19?
   A: <Context value> can be used as the provider directly (no .Provider),
      and use(Context) can read it conditionally.
   ============================================================ */
