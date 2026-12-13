import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Runs every *.test.jsx / *.test.tsx in the repo (16_Testing and anything else you add)
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.js"],
    include: ["**/*.test.{js,jsx,ts,tsx}"],
    exclude: ["**/node_modules/**"],
  },
});
