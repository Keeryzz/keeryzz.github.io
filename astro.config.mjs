import { defineConfig } from "astro/config";
import math from "remark-math";
import katex from "rehype-katex";
export default defineConfig({
  outDir: process.env.LOCAL_NOTES === "1" ? "./local-dist" : "./dist",
  site: process.env.SITE_URL || "http://localhost:4321",
  base: process.env.BASE_PATH || "/",
  markdown: {
    remarkPlugins: [math],
    rehypePlugins: [katex],
    shikiConfig: { themes: { light: "github-light", dark: "github-dark" } },
  },
  vite: {
    define: {
      "import.meta.env.SHOW_LOCAL_NOTES": JSON.stringify(
        !process.env.CI && process.env.LOCAL_NOTES === "1",
      ),
    },
    build: { chunkSizeWarningLimit: 2000 },
  },
});
