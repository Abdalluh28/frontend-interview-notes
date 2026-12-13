// Try it: paste into 0_playground/src/App.jsx and render <MutationsApp />
// 14_React_Query 3 — Mutations, callbacks, invalidation, queryClient methods, optimistic updates
// Docs: https://tanstack.com/query/latest/docs/framework/react/guides/mutations | https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates

import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient, useMutationState } from "@tanstack/react-query";
import { useState } from "react";

/* ============================================================
   useMutation — CREATE / UPDATE / DELETE

       const { mutate, mutateAsync, isPending, isError, error, data, reset } = useMutation({
         mutationFn: createStudent,          // (variables) => Promise
         onMutate, onSuccess, onError, onSettled,
       });
       mutate(newStudent);

   Unlike queries, mutations don't run automatically and aren't cached by
   key. status: "idle" | "pending" | "error" | "success".

   Lifecycle when you call mutate(variables):
   1. a Mutation is created and stored in the MutationCache, status "pending"
   2. onMutate(variables) runs (before the request) -> can return a CONTEXT
   3. mutationFn(variables) runs, React Query waits for the promise
   4. success -> onSuccess(data, variables, context)
      failure -> onError(error, variables, context)   (no retries by default)
   5. onSettled(data, error, variables, context) — always, like `finally`
   6. the component is notified and re-renders

   Callbacks can be defined in useMutation (logic that always applies:
   invalidation) AND in mutate(vars, { onSuccess }) (UI for this call:
   close modal, navigate, toast). The useMutation ones run first.
   ============================================================ */


/* ============================================================
   mutate vs mutateAsync
   - mutate: fire-and-forget; errors are handled by onError, never thrown
   - mutateAsync: returns a promise -> await it; YOU must try/catch
   Use mutateAsync when the mutation is one step of a bigger async flow:
       const student = await createStudent.mutateAsync(data);
       await uploadAvatar.mutateAsync({ id: student.id, file });
   (with mutate you'd nest callbacks inside callbacks)
   ============================================================ */


/* ============================================================
   INVALIDATION — KEEPING THE CACHE IN SYNC AFTER A WRITE

   queryClient.invalidateQueries({ queryKey: ["todos"] })
   1. marks every matching query as STALE (ignores staleTime)
   2. immediately REFETCHES the ones that are ACTIVE (rendered on screen);
      inactive ones refetch next time they're used
   Matching is by PREFIX: ["todos"] matches ["todos"], ["todos", 1],
   ["todos", { done: true }]. Use exact: true for only ["todos"].
   invalidateQueries() with no filter = everything.

   It returns a promise: return it from onSuccess/onSettled to keep the
   mutation "pending" until the fresh data has arrived.

   Alternative: setQueryData with the server response (no extra request),
   e.g. after updating one item, write it into ["todos", id].
   ============================================================ */


/* ============================================================
   queryClient — THE GATEWAY TO THE CACHE   (const queryClient = useQueryClient())
   getQueryData(key)                 read from cache, no request (undefined if missing)
   setQueryData(key, updater)        write to cache (immutable updater: old => new)
   getQueriesData({ queryKey })      read all matching queries -> [[key, data], ...]
   setQueriesData({ queryKey }, fn)  write all matching
   invalidateQueries({ queryKey })   stale + refetch active
   refetchQueries({ queryKey })      refetch now (even if fresh)
   cancelQueries({ queryKey })       cancel in-flight requests
   removeQueries({ queryKey })       delete from cache
   prefetchQuery(options) / ensureQueryData(options)   fetch into cache
   clear()                           wipe everything (on LOGOUT, so the next
                                     user doesn't see the previous user's data;
                                     pair it with a redirect — see 15_Architecture/3)
   ============================================================ */


/* ============================================================
   OPTIMISTIC UPDATES

   Pessimistic: UI changes only after the server responds -> feels slow for
   likes, toggles, reordering.
   Optimistic: update the UI immediately, assume success, ROLL BACK on error.

   Recipe (via the cache):
   onMutate:
     1. await cancelQueries(key)        stop refetches that could overwrite us
     2. const previous = getQueryData(key)   snapshot for rollback
     3. setQueryData(key, old => updated)    show the change now
     4. return { previous }             -> becomes `context`
   onError:   setQueryData(key, context.previous)   rollback
   onSettled: invalidateQueries(key)    the SERVER is the source of truth
                                        (real ids, timestamps, other changes)

   Simpler alternative (no cache surgery): render the pending `variables`
   from the mutation as an extra item until it settles (useMutation's
   variables + isPending, or useMutationState across components).
   ============================================================ */

// ---------- fake API ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let TODOS = [
  { id: 1, title: "Learn React Query", done: false },
  { id: 2, title: "Build the ERP dashboard", done: true },
];
let failNext = false;

const api = {
  async getTodos() {
    console.log("🌐 GET /todos");
    await sleep(500);
    return TODOS;
  },
  async addTodo(title) {
    await sleep(1000);
    if (failNext) { failNext = false; throw new Error("Server error, todo not saved"); }
    const todo = { id: Date.now(), title, done: false };
    TODOS = [...TODOS, todo];
    return todo;
  },
  async toggleTodo(id) {
    await sleep(1000);
    if (failNext) { failNext = false; throw new Error("Server error, toggle reverted"); }
    TODOS = TODOS.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    return TODOS.find((t) => t.id === id);
  },
  async deleteTodo(id) {
    await sleep(600);
    TODOS = TODOS.filter((t) => t.id !== id);
  },
};

const todosKey = ["todos"];

// ---------- mutation hooks (one per action, keeps components clean) ----------
function useAddTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["addTodo"],
    mutationFn: api.addTodo,
    onSettled: () => queryClient.invalidateQueries({ queryKey: todosKey }), // returned promise: stay pending until refetched
  });
}

function useToggleTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.toggleTodo,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: todosKey });
      const previous = queryClient.getQueryData(todosKey);
      queryClient.setQueryData(todosKey, (old) => old.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
      return { previous }; // context
    },
    onError: (error, id, context) => {
      queryClient.setQueryData(todosKey, context.previous); // rollback
      console.warn("rolled back:", error.message);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: todosKey }),
  });
}

function useDeleteTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteTodo,
    onSuccess: (_data, id) => {
      // no refetch needed: remove it from the cache ourselves
      queryClient.setQueryData(todosKey, (old) => old.filter((t) => t.id !== id));
    },
  });
}

// ---------- components ----------
function AddTodoForm() {
  const [title, setTitle] = useState("");
  const addTodo = useAddTodo();

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    addTodo.mutate(title, {
      onSuccess: () => setTitle(""), // UI-only callback for this call
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New todo" />
      <button disabled={addTodo.isPending}>{addTodo.isPending ? "Adding..." : "Add"}</button>
      {addTodo.isError && <small style={{ color: "crimson" }}> {addTodo.error.message}</small>}
    </form>
  );
}

function TodoList() {
  const { data: todos, isPending } = useQuery({ queryKey: todosKey, queryFn: api.getTodos });
  const toggle = useToggleTodo();
  const del = useDeleteTodo();

  // optimistic "pending" items from the add mutation, read from anywhere via useMutationState
  const pendingTitles = useMutationState({
    filters: { mutationKey: ["addTodo"], status: "pending" },
    select: (mutation) => mutation.state.variables,
  });

  if (isPending) return <p>Loading todos...</p>;

  return (
    <ul>
      {todos.map((t) => (
        <li key={t.id}>
          <input type="checkbox" checked={t.done} onChange={() => toggle.mutate(t.id)} />{" "}
          <span style={{ textDecoration: t.done ? "line-through" : "none" }}>{t.title}</span>{" "}
          <button onClick={() => del.mutate(t.id)} disabled={del.isPending && del.variables === t.id}>✕</button>
        </li>
      ))}
      {pendingTitles.map((title, i) => (
        <li key={`pending-${i}`} style={{ opacity: 0.5 }}>⏳ {title}</li>
      ))}
    </ul>
  );
}

function Demo() {
  const [fail, setFail] = useState(false);
  return (
    <>
      <label>
        <input type="checkbox" checked={fail} onChange={(e) => { setFail(e.target.checked); failNext = e.target.checked; }} />
        make the next request fail (see the rollback)
      </label>
      <AddTodoForm />
      <TodoList />
    </>
  );
}

const queryClient = new QueryClient();

export function MutationsApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <Demo />
    </QueryClientProvider>
  );
}


/* ============================================================
   GOTCHAS
   - Forgetting to invalidate/update the cache after a mutation -> the list
     on screen stays old.
   - setQueryData updater must be immutable (old => new), never mutate `old`.
   - Optimistic updates without cancelQueries -> an in-flight refetch can
     overwrite your optimistic data.
   - mutateAsync without try/catch -> unhandled promise rejection.
   - Side effects for one specific call (close modal) belong in mutate's
     callbacks; they don't run if the component unmounted before it finished.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Query vs mutation?
   A: Queries read data, run automatically and are cached by key. Mutations
      change data, run only when you call mutate, and aren't cached by key.

   Q: What does invalidateQueries do?
   A: Marks matching queries stale (ignoring staleTime) and refetches the
      active ones right away; others refetch when next used. Matching is by
      key prefix unless exact: true.

   Q: How do you do an optimistic update?
   A: In onMutate: cancel queries, snapshot the data, setQueryData with the
      expected result, return the snapshot. In onError: restore it. In
      onSettled: invalidate to sync with the server.

   Q: mutate vs mutateAsync?
   A: mutate is fire-and-forget with callbacks; mutateAsync returns a promise
      for sequential async flows and needs try/catch.

   Q: What should happen to the cache on logout?
   A: Remove it (queryClient.clear() + redirect to /login, or removeQueries for
      everything except the auth query) so the next user doesn't see private data.
   ============================================================ */
