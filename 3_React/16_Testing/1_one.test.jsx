// Run: npm test  (at the root of 21_React)   |   only this file: npx vitest 16_Testing/1_one
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Counter, LoginForm } from "./1_one.jsx";

describe("Counter", () => {
  it("starts at the initial value", () => {
    render(<Counter initial={2} />);
    expect(screen.getByText("Count: 2")).toBeInTheDocument();
  });

  it("increments when the user clicks the button", async () => {
    const user = userEvent.setup();
    render(<Counter />);

    await user.click(screen.getByRole("button", { name: /increment/i }));
    await user.click(screen.getByRole("button", { name: /increment/i }));

    expect(screen.getByText("Count: 2")).toBeInTheDocument();
  });

  it("disables the button and shows a message at max", async () => {
    const user = userEvent.setup();
    render(<Counter max={1} />);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument(); // queryBy: assert absence

    await user.click(screen.getByRole("button", { name: /increment/i }));

    expect(screen.getByRole("button", { name: /increment/i })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent("Max reached");
  });

  it("resets to the initial value", async () => {
    const user = userEvent.setup();
    render(<Counter initial={1} />);
    await user.click(screen.getByRole("button", { name: /increment/i }));
    await user.click(screen.getByRole("button", { name: /reset/i }));
    expect(screen.getByText("Count: 1")).toBeInTheDocument();
  });
});

describe("LoginForm", () => {
  it("shows a validation error for an invalid email and doesn't submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(); // a mock function: records its calls
    render(<LoginForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Email"), "not-an-email");
    await user.click(screen.getByRole("button", { name: /log in/i }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits email and password when valid", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Email"), "abdo@azl.com");
    await user.type(screen.getByLabelText("Password"), "supersecret");
    await user.click(screen.getByRole("button", { name: /log in/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ email: "abdo@azl.com", password: "supersecret" });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("lets the user submit with the Enter key", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Email"), "a@b.com");
    await user.type(screen.getByLabelText("Password"), "12345678{Enter}"); // special keys in {}

    expect(onSubmit).toHaveBeenCalled();
  });
});
