import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// StrictMode is ON on purpose: in development it renders components twice
// and runs effects mount -> unmount -> mount, to expose impure code.
// Remove it when a demo is about counting renders.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
