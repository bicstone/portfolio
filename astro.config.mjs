import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

import { cloudflareHeaders } from "./src/integrations/cloudflare-headers";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: "https://bicstone.me",
  trailingSlash: "never",
  integrations: [sitemap(), cloudflareHeaders()],
  image: {
    remotePatterns: [{ protocol: "https" }],
  },
  build: {
    format: "file",
    inlineStylesheets: "always",
  },
});
