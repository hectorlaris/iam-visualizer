import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Deployed at https://yousafkhamza.github.io/iam-visualizer/
// If you rename the repo, update `base` to match.
export default defineConfig({
  plugins: [react()],
  base: "/iam-visualizer/",
});
