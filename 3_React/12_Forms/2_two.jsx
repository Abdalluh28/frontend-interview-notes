// Try it: paste a component into 0_playground/src/App.jsx (react-hook-form, zod and @hookform/resolvers are installed there)
// 12_Forms 2 — react-hook-form + zod
// Docs: https://react-hook-form.com/get-started | https://zod.dev | https://github.com/react-hook-form/resolvers

import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

/* ============================================================
   REACT-HOOK-FORM (RHF) — THE IDEA

   - inputs are UNCONTROLLED: RHF registers each input with a ref and reads
     values from the DOM -> typing does NOT re-render the whole form
     (2_State/3). Only components that subscribe to a value/error re-render.
   - it tracks values, errors, touched/dirty fields, submit state for you.

   Main API:
       const { register, handleSubmit, formState, reset, watch, setError, control } = useForm(options);

       <input {...register("email", rules)} />   // gives name, ref, onChange, onBlur
       <form onSubmit={handleSubmit(onValid, onInvalid)}>  // validates, then calls onValid(data)
       formState.errors.email?.message           // error per field
       formState.isSubmitting / isDirty / isValid
       reset(values?)                            // back to defaults or new values
       watch("field") / useWatch                 // subscribe to a value (re-renders)
       setError("email", { message })            // e.g. errors from the server
       <Controller control={control} .../>       // for controlled UI components
   ============================================================ */


/* ============================================================
   ZOD — ONE SCHEMA = VALIDATION + TYPES

   Zod describes the SHAPE of data and validates it at RUNTIME:
       const schema = z.object({ email: z.email(), age: z.number().min(18) });
       schema.parse(data)       // returns typed data or THROWS
       schema.safeParse(data)   // { success, data } | { success: false, error }
       type Form = z.infer<typeof schema>   // TypeScript type from the schema

   The same schema can validate the form on the client, the request body on
   the server, and API responses (9_TypeScript/2).
   zodResolver(schema) plugs it into RHF -> no `rules` in register().
   (Zod v4: top-level formats like z.email(), z.url(); error message as a string
    or { error: "..." }.)
   ============================================================ */

const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    email: z.email("Enter a valid email"),
    age: z.coerce.number("Age must be a number").int().min(16, "You must be 16+"), // input values are strings -> coerce
    role: z.enum(["frontend", "backend", "fullstack"], "Pick a role"),
    password: z.string().min(8, "At least 8 characters"),
    confirmPassword: z.string(),
    terms: z.literal(true, "You must accept the terms"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"], // which field shows the error
  });

// type SignupValues = z.infer<typeof signupSchema>;   // in a .tsx file

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function SignupForm() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", age: "", role: "frontend", password: "", confirmPassword: "", terms: false },
    mode: "onTouched", // validate after blur, then on every change
  });

  const role = watch("role"); // subscribes -> this component re-renders when role changes

  async function onSubmit(data) {
    await sleep(800); // fake API
    if (data.email === "taken@test.com") {
      setError("email", { message: "This email is already registered" }); // server-side error
      return;
    }
    console.log("valid & typed data:", data); // age is a NUMBER here thanks to coerce
    reset(); // back to defaultValues
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: "grid", gap: 6, maxWidth: 320 }}>
      <Field label="Name" error={errors.name}>
        <input {...register("name")} />
      </Field>

      <Field label="Email (try taken@test.com)" error={errors.email}>
        <input type="email" {...register("email")} />
      </Field>

      <Field label="Age" error={errors.age}>
        <input type="number" {...register("age")} />
      </Field>

      <Field label="Role" error={errors.role}>
        <select {...register("role")}>
          <option value="frontend">Frontend</option>
          <option value="backend">Backend</option>
          <option value="fullstack">Fullstack</option>
        </select>
      </Field>
      {role === "backend" && <small>☕ Spring Boot, nice.</small>}

      <Field label="Password" error={errors.password}>
        <input type="password" {...register("password")} />
      </Field>

      <Field label="Confirm password" error={errors.confirmPassword}>
        <input type="password" {...register("confirmPassword")} />
      </Field>

      <label>
        <input type="checkbox" {...register("terms")} /> I accept the terms
      </label>
      {errors.terms && <small style={{ color: "crimson" }}>{errors.terms.message}</small>}

      <button disabled={isSubmitting || !isDirty}>{isSubmitting ? "Creating..." : "Create account"}</button>
    </form>
  );
}

function Field({ label, error, children }) {
  return (
    <label style={{ display: "grid" }}>
      {label}
      {children}
      {error && <small style={{ color: "crimson" }}>{error.message}</small>}
    </label>
  );
}


/* ============================================================
   CONTROLLER — FOR CONTROLLED COMPONENTS

   UI-library inputs (date pickers, react-select, shadcn Select, sliders)
   don't expose a DOM input to register(). Wrap them in <Controller>: it gives
   you { field: { value, onChange, onBlur, ref }, fieldState: { error } }.
   (render prop pattern — 8_Custom_Hooks&Patterns/2)

   useFieldArray — DYNAMIC LISTS OF FIELDS (order items, phone numbers...)
   fields (with stable ids for keys), append, remove, move...
   ============================================================ */

const orderSchema = z.object({
  customer: z.string().min(1, "Customer is required"),
  rating: z.number().min(1, "Rate the order"),
  items: z
    .array(z.object({ product: z.string().min(1, "Required"), qty: z.coerce.number().min(1, "Min 1") }))
    .min(1, "Add at least one item"),
});

function StarRating({ value, onChange }) {
  // a "controlled" custom input: no <input>, just value + onChange
  return (
    <span>
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} onClick={() => onChange(n)} style={{ color: n <= value ? "orange" : "#ccc" }}>
          ★
        </button>
      ))}
    </span>
  );
}

export function OrderForm() {
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(orderSchema),
    defaultValues: { customer: "", rating: 0, items: [{ product: "", qty: 1 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  return (
    <form onSubmit={handleSubmit((data) => console.log(data))} style={{ display: "grid", gap: 6, maxWidth: 360 }}>
      <input placeholder="Customer" {...register("customer")} />
      {errors.customer && <small style={{ color: "crimson" }}>{errors.customer.message}</small>}

      <Controller
        name="rating"
        control={control}
        render={({ field, fieldState }) => (
          <div>
            <StarRating value={field.value} onChange={field.onChange} />
            {fieldState.error && <small style={{ color: "crimson" }}> {fieldState.error.message}</small>}
          </div>
        )}
      />

      {fields.map((field, index) => (
        <div key={field.id}> {/* field.id, not index */}
          <input placeholder="Product" {...register(`items.${index}.product`)} />
          <input type="number" style={{ width: 60 }} {...register(`items.${index}.qty`)} />
          <button type="button" onClick={() => remove(index)}>✕</button>
          {errors.items?.[index]?.product && <small style={{ color: "crimson" }}> {errors.items[index].product.message}</small>}
        </div>
      ))}
      {errors.items?.root && <small style={{ color: "crimson" }}>{errors.items.root.message}</small>}

      <button type="button" onClick={() => append({ product: "", qty: 1 })}>+ Add item</button>
      <button>Place order</button>
    </form>
  );
}


/* ============================================================
   REAL-PROJECT TIPS
   - Put schemas in their own file (features/auth/schemas.ts) and share them
     with the API layer; in TS: useForm<z.infer<typeof schema>>().
   - Edit forms: load data, then reset(data) to fill the form (defaultValues
     only apply on the first render). Or pass `values` to useForm.
   - Map server validation errors to fields with setError; general errors
     with setError("root.server", { message }).
   - shadcn/ui's <Form> components are built on RHF + Controller.
   - With React Query: onSubmit -> mutation.mutate(data) (14_React_Query).
   ============================================================ */


/* ============================================================
   GOTCHAS
   - register() must be SPREAD: {...register("name")}.
   - Number inputs give strings -> z.coerce.number() or valueAsNumber: true.
   - defaultValues are needed for every field (avoid undefined -> controlled/
     uncontrolled warnings and broken reset()).
   - watch() at the top re-renders the whole form on every change; use
     useWatch in a child component to isolate it.
   - Using index as key in useFieldArray -> wrong values after remove. Use field.id.
   - Buttons that shouldn't submit need type="button".
   - An object-level .refine() (passwords match) only runs once the object's
     own fields are valid. So "Passwords don't match" appears after the other
     errors are fixed. Try it in SignupForm.
   ============================================================ */


/* ============================================================
   QUICK REVIEW

   Q: Why is react-hook-form fast?
   A: It uses uncontrolled inputs registered by ref, so typing doesn't
      re-render the form; only subscribers to specific values re-render.

   Q: What does zod add?
   A: A runtime schema for validation that also produces TypeScript types
      (z.infer), reusable on client and server. zodResolver connects it to RHF.

   Q: When do you need Controller?
   A: For controlled components that don't expose a native input ref (UI
      library selects, date pickers, custom inputs).

   Q: How do you show an error coming from the API?
   A: setError("field", { message }) or setError("root.server", ...).

   Q: How do you validate that two fields match?
   A: .refine() on the object schema with a path pointing to the field that
      should show the error.
   ============================================================ */
