// adds DOM matchers: toBeInTheDocument, toBeDisabled, toHaveValue, ...
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup()); // unmount rendered components after each test
