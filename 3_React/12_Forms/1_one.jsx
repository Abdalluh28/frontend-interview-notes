// Try it: paste a component into 0_playground/src/App.jsx
// 12_Forms 1 — Forms by hand, validation UX, React 19 form actions (useActionState, useFormStatus)
// Docs: https://react.dev/reference/react-dom/components/form | https://react.dev/reference/react/useActionState | https://react.dev/reference/react-dom/hooks/useFormStatus

import { useState, useActionState } from "react";
import { useFormStatus } from "react-dom";

/* ============================================================
   WHAT A REAL FORM NEEDS

   values, validation rules, error messages, WHEN to show errors (not while
   the user is still typing the first letter), submit state (disable the
   button, "Saving..."), server errors, reset after success, accessibility
   (labels, aria-invalid, focus the first error).

   Doing all of this by hand for every form = lots of state and repetition.
   That's why libraries exist (2_two.jsx). But first, the manual version, to
   understand what they automate.
   ============================================================ */

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Name is required";
  if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Enter a valid email";
  if (values.password.length < 8) errors.password = "At least 8 characters";
  return errors;
}

export function ManualForm() {
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [touched, setTouched] = useState({});        // which fields the user has left
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const errors = validate(values);                    // DERIVED: no errors state to sync
  const isValid = Object.keys(errors).length === 0;
  const showError = (field) => (touched[field] || submitted) && errors[field];

  function handleChange(e) {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  }

  function handleBlur(e) {
    setTouched((t) => ({ ...t, [e.target.name]: true })); // show errors after leaving the field
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    if (!isValid) return;
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 1000)); // fake API
    setIsSubmitting(false);
    console.log("sent", values);
    setValues({ name: "", email: "", password: "" });
    setTouched({});
    setSubmitted(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {["name", "email", "password"].map((field) => (
        <div key={field}>
          <label htmlFor={field}>{field}</label>
          <input
            id={field}
            name={field}
            type={field === "password" ? "password" : "text"}
            value={values[field]}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={!!showError(field)}
          />
          {showError(field) && <small style={{ color: "crimson" }}>{errors[field]}</small>}
        </div>
      ))}
      <button disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Sign up"}</button>
    </form>
  );
}
/* Count the state: values, touched, submitted, isSubmitting + validation +
   reset logic... for ONE simple form. And every keystroke re-renders the
   whole form (controlled inputs). */


/* ============================================================
   VALIDATION UX — WHEN TO SHOW ERRORS
   - onSubmit: show all errors only after the first submit attempt
   - onBlur ("touched"): show a field's error after the user leaves it
   - onChange after the first error: re-validate live so the error disappears
     as soon as it's fixed
   Common good default: validate on blur/submit, re-validate on change.
   (react-hook-form: mode "onTouched" or "onSubmit" + reValidateMode "onChange")

   Always validate on the SERVER too. Client validation is UX only.
   ============================================================ */


/* ============================================================
   REACT 19 FORM ACTIONS

   <form action={fn}>: React calls fn(formData) on submit.
   - no e.preventDefault(), no onSubmit
   - inputs can be UNCONTROLLED (name + defaultValue), values come in FormData
   - the submission runs inside a TRANSITION: React tracks pending state
   - after success, React RESETS uncontrolled fields automatically

   useActionState(action, initialState) -> [state, formAction, isPending]
   - wraps your action; your action receives (previousState, formData)
     and RETURNS the next state (errors, success message, saved values...)

   useFormStatus() -> { pending, data, method } of the PARENT <form>
   - must be called in a component rendered INSIDE the form
     (great for a reusable <SubmitButton />)

   Works on the client in any React 19 app, and with Server Functions in
   Next.js ("use server") where the action runs on the server (17_SSR&Next.js).
   ============================================================ */

async function subscribeAction(prevState, formData) {
  const email = formData.get("email");
  await new Promise((r) => setTimeout(r, 1000)); // pretend API call

  if (!String(email).includes("@")) {
    return { error: "Please enter a valid email", email }; // keep what the user typed
  }
  return { success: `Subscribed ${email} ✅`, email: "" };
}

function SubmitButton({ children }) {
  const { pending } = useFormStatus(); // reads the status of the form it's inside
  return <button disabled={pending}>{pending ? "Sending..." : children}</button>;
}

export function NewsletterForm() {
  const [state, formAction, isPending] = useActionState(subscribeAction, { email: "" });

  return (
    <form action={formAction}>
      <input name="email" placeholder="you@example.com" defaultValue={state.email} key={state.email} />
      <SubmitButton>Subscribe</SubmitButton>
      {state.error && <p style={{ color: "crimson" }}>{state.error}</p>}
      {state.success && <p>{state.success}</p>}
      {isPending && <small>(isPending from useActionState too)</small>}
    </form>
  );
}
// key={state.email}: after an error React resets the form; the key + defaultValue
// puts the typed value back. (React 19 resets uncontrolled forms after every action.)


/* ============================================================
   WHICH APPROACH WHEN
   - tiny form (search box, newsletter): plain state or a form action
   - forms with several fields, validation, dynamic fields, wizards:
     react-hook-form + zod (2_two.jsx) — the standard in React apps
   - Next.js server mutations: form actions + useActionState, validate with
     zod on the server, optionally combined with react-hook-form on the client
   ============================================================ */


/* ============================================================
   GOTCHAS
   - Showing errors on the first keystroke is annoying -> touched/submitted.
   - Storing `errors` in state AND computing validity separately -> out of sync.
     Derive errors from values (or let the library own them).
   - <button> inside a form defaults to type="submit" -> use type="button"
     for buttons that shouldn't submit.
   - useFormStatus in the SAME component that renders the <form> doesn't work;
     it must be a child of the form.
   - FormData values are strings (or File). Convert numbers/booleans.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Why use a form library instead of useState?
   A: Real forms need values, validation, touched/submitted tracking, submit
      state, server errors and reset. Libraries handle it with less code and
      fewer re-renders.

   Q: When should validation errors appear?
   A: Usually after the user leaves a field (blur) or after the first submit,
      then re-validate on change so errors disappear as soon as they're fixed.

   Q: What are React 19 form actions?
   A: <form action={fn}> calls fn with FormData inside a transition, tracks
      pending state, and resets uncontrolled fields after success.

   Q: useActionState vs useFormStatus?
   A: useActionState wraps an action and returns its last result + pending.
      useFormStatus gives the pending status of the parent form to any
      component inside it (e.g. a submit button).

   Q: Is client-side validation enough?
   A: No. It's for UX; the server must validate again.
   ============================================================ */
