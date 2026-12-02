import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

import { inlineStyleCsp } from "./src/integrations/inline-style-csp";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: "https://bicstone.me",
  trailingSlash: "never",
  integrations: [sitemap(), inlineStyleCsp()],
  image: {
    remotePatterns: [{ protocol: "https" }],
  },
  build: {
    format: "file",
    inlineStylesheets: "always",
  },
});
