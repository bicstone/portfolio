import rss from "@astrojs/rss";
import type { APIRoute } from "astro";

import { getOutputs } from "../lib/collections";
import { SITE_DESCRIPTION, SITE_TITLE } from "../lib/site";

export const GET: APIRoute = async ({ site }) => {
  if (site === undefined) {
    throw new Error("The site option is not set in astro.config.mjs");
  }
  const outputs = await getOutputs();
  return await rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site,
    trailingSlash: false,
    customData: "<language>ja</language>",
    items: outputs.map(({ title, url, date, meta }) => ({
      title,
      link: url,
      pubDate: date,
      description: meta,
    })),
  });
};
