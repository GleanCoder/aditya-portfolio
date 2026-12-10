import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  integrations: [react()],
  markdown: { shikiConfig: { theme: "gruvbox-dark-hard" } }, // code blocks in blog posts
  vite: { plugins: [tailwindcss()] },
});
