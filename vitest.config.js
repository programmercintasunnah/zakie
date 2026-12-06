import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { projectImagesPlugin } from "./scripts/projectImagesPlugin.mjs";

export default defineConfig({
  plugins: [projectImagesPlugin(), react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.js"],
    restoreMocks: true,
    clearMocks: true,
  },
});
