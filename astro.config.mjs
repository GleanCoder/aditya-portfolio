import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  prefetch: { prefetchAll: true, defaultStrategy: "hover" }, // pages feel instant on click
  integrations: [react()],
  markdown: { shikiConfig: { theme: "gruvbox-dark-hard" } }, // code blocks in blog posts
  vite: { plugins: [tailwindcss()] },
});
