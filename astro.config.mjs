import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: "https://bicstone.me",
  trailingSlash: "never",
  integrations: [sitemap()],
  image: {
    remotePatterns: [{ protocol: "https" }],
  },
  build: {
    format: "file",
    inlineStylesheets: "never",
  },
});
