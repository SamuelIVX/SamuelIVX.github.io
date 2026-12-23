import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "/",
  test: {
    environment: "jsdom",
    setupFiles: "./src/setupTests.jsx",
    exclude: ["**/node_modules/**", "**/dist/**", "**/cypress/**", "**/playwright/**", "tests/e2e/**"],
  },
});
