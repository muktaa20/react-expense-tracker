import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// On GitHub Pages the app lives at /react-expense-tracker/, not at the site root.
// The deploy workflow sets GITHUB_PAGES=true; everywhere else (local, Vercel) it's "/".
export default defineConfig({
  base: process.env.GITHUB_PAGES ? "/react-expense-tracker/" : "/",
  plugins: [react()],
});
