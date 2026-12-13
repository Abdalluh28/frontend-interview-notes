// Try it: paste a component into 0_playground/src/App.jsx (@reduxjs/toolkit and react-redux are installed there)
// 13_State_Management 2 — Redux & Redux Toolkit, thunks, choosing a tool
// Docs: https://redux.js.org/tutorials/essentials/part-1-overview-concepts | https://redux-toolkit.js.org

import { configureStore, createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { Provider, useSelector, useDispatch } from "react-redux";

/* ============================================================
   REDUX — THE MODEL

   One global STORE holding the app state, updated only through ACTIONS
   processed by pure REDUCERS (same idea as useReducer — 6_Reducer&Context/1,
   but global and outside React).

       UI --dispatch(action)--> store --reducer(state, action)--> new state
          <--- components subscribed with useSelector re-render ----

   Principles: single source of truth, state is read-only (change it only by
   dispatching), changes are made by pure functions.
   Benefits: predictable, every change is an action you can log/replay
   (Redux DevTools time travel), clear patterns for big teams.

   Classic Redux had lots of boilerplate (action types, action creators,
   switch reducers, manual immutable updates). REDUX TOOLKIT (RTK) is now the
   official way to write Redux — always use it for new code.
   ============================================================ */


/* ============================================================
   REDUX TOOLKIT

   createSlice({ name, initialState, reducers })
   - generates action creators + action types automatically
     (accountSlice.actions.deposit(100) -> { type: "account/deposit", payload: 100 })
   - reducers can "MUTATE" state: RTK uses IMMER, which records the changes
     on a draft and produces a new immutable object
   - extraReducers: respond to actions defined elsewhere (thunks, other slices)

   configureStore({ reducer: { account, cart } })
   - combines slices, adds the thunk middleware, enables DevTools, and
     warns about mutations / non-serializable values in development

   In components:
   - <Provider store={store}> once at the top
   - useSelector(state => state.account.balance)  -> subscribes to that value
   - useDispatch()                                 -> dispatch actions
   ============================================================ */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ASYNC LOGIC: thunks. createAsyncThunk dispatches pending / fulfilled / rejected for you.
export const convertAndDeposit = createAsyncThunk("account/convertAndDeposit", async ({ amount, currency }) => {
  await sleep(800); // real app: fetch an exchange-rate API
  const rates = { USD: 48, EUR: 52, EGP: 1 };
  if (!rates[currency]) throw new Error("Unknown currency");
  return amount * rates[currency]; // becomes action.payload of "fulfilled"
});

const accountSlice = createSlice({
  name: "account",
  initialState: { balance: 0, loan: 0, status: "idle", error: null },
  reducers: {
    deposit(state, action) {
      state.balance += action.payload; // looks like mutation -> Immer makes it immutable
    },
    withdraw(state, action) {
      if (action.payload > state.balance) return; // ignore invalid
      state.balance -= action.payload;
    },
    requestLoan: {
      // prepare: shape the payload from several arguments
      prepare(amount, purpose) {
        return { payload: { amount, purpose } };
      },
      reducer(state, action) {
        if (state.loan > 0) return;
        state.loan = action.payload.amount;
        state.balance += action.payload.amount;
      },
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(convertAndDeposit.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(convertAndDeposit.fulfilled, (state, action) => {
        state.status = "idle";
        state.balance += action.payload;
      })
      .addCase(convertAndDeposit.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message;
      });
  },
});

export const { deposit, withdraw, requestLoan } = accountSlice.actions;

export const store = configureStore({
  reducer: { account: accountSlice.reducer },
});
// TS: export type RootState = ReturnType<typeof store.getState>; export type AppDispatch = typeof store.dispatch;

// selectors: keep "how to read state" in one place
const selectBalance = (state) => state.account.balance;
const selectAccount = (state) => state.account;

function Balance() {
  const balance = useSelector(selectBalance); // re-renders only when balance changes
  return <h3>Balance: {balance.toLocaleString()} EGP</h3>;
}

function AccountOperations() {
  const dispatch = useDispatch();
  const { loan, status, error } = useSelector(selectAccount);

  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      <button onClick={() => dispatch(deposit(500))}>Deposit 500</button>
      <button onClick={() => dispatch(withdraw(200))}>Withdraw 200</button>
      <button onClick={() => dispatch(requestLoan(1000, "laptop"))} disabled={loan > 0}>Loan 1000</button>
      <button onClick={() => dispatch(convertAndDeposit({ amount: 10, currency: "USD" }))}>
        {status === "loading" ? "Converting..." : "Deposit $10"}
      </button>
      <button onClick={() => dispatch(convertAndDeposit({ amount: 10, currency: "XYZ" }))}>Bad currency</button>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
    </div>
  );
}

export function ReduxDemo() {
  return (
    <Provider store={store}>
      <Balance />
      <AccountOperations />
      <small>Install Redux DevTools in the browser to see every action.</small>
    </Provider>
  );
}


/* ============================================================
   RTK QUERY
   RTK includes RTK Query, a server-state tool like React Query
   (createApi + auto-generated hooks: useGetProductsQuery). If a project
   already uses Redux, RTK Query is the natural choice for server data;
   otherwise React Query is more common (14_React_Query).
   ============================================================ */


/* ============================================================
   CHOOSING A TOOL — HONEST SUMMARY

                   | Context + reducer | Zustand              | Redux Toolkit
   ----------------|-------------------|----------------------|---------------------------
   setup           | built in          | tiny, no provider    | more structure, Provider
   re-renders      | all consumers     | selectors            | selectors
   devtools        | no                | via middleware       | excellent (time travel)
   async           | by hand           | plain async actions  | thunks / RTK Query
   best for        | low-frequency     | most apps' client    | large apps/teams, complex
                   | data, small apps  | state                | flows, existing Redux code

   In job listings Redux is still very common (lots of existing code), so
   knowing RTK matters even if you'd pick Zustand for a new project.
   ============================================================ */


/* ============================================================
   GOTCHAS
   - Immer: either MUTATE the draft or RETURN a new value — not both.
   - Non-serializable values in the store (Dates, class instances, functions)
     -> warnings; store ISO strings / plain data.
   - useSelector returning a new object/array each call -> re-renders every
     time. Select primitives, or memoize with createSelector (reselect).
   - Side effects (fetch, localStorage) belong in thunks/listeners, not reducers.
   - Don't put everything in Redux: local UI state stays local.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Explain the Redux data flow.
   A: Components dispatch actions; the store runs the reducer(state, action)
      to get the next state; components subscribed with useSelector re-render
      if their selected value changed.

   Q: What does Redux Toolkit improve?
   A: createSlice generates actions and uses Immer so reducers can be written
      with "mutations"; configureStore sets up thunks and DevTools;
      createAsyncThunk handles async lifecycles; RTK Query handles server data.

   Q: How do you handle async logic in Redux?
   A: Thunks (createAsyncThunk) that dispatch pending/fulfilled/rejected
      actions, or RTK Query for data fetching.

   Q: Redux vs Zustand vs Context?
   A: Context for rarely-changing data; Zustand for simple global client
      state with selectors; Redux Toolkit for large apps that benefit from its
      structure, middleware and DevTools.

   Q: Why does Redux require immutability?
   A: It detects changes by reference to decide what to re-render and to keep
      history (DevTools). Immer gives immutability while writing simple code.
   ============================================================ */
