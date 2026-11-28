import { z } from "astro/zod";
import { XMLParser } from "fast-xml-parser";

import { fetchOk, type RemoteEntry } from "./remote";

const rssSchema = z.object({
  rss: z.object({
    channel: z.object({
      item: z
        .array(
          z.object({
            title: z.string(),
            link: z.url(),
            pubDate: z.coerce.date(),
            "media:thumbnail": z.url().optional(),
          }),
        )
        .default([]),
    }),
  }),
});

export type RssItem = z.infer<
  typeof rssSchema
>["rss"]["channel"]["item"][number];

const parser = new XMLParser({
  parseTagValue: false,
  isArray: (tagName) => tagName === "item",
});

export const parseRss = (xml: string): RssItem[] => {
  const parsed: unknown = parser.parse(xml);
  return rssSchema.parse(parsed).rss.channel.item;
};

export const fetchRssEntries = async (
  url: string,
  include: (item: RssItem) => boolean = () => true,
): Promise<RemoteEntry[]> => {
  const response = await fetchOk(url);
  return parseRss(await response.text())
    .filter(include)
    .map(({ title, link, pubDate }) => ({
      id: link,
      data: { title, url: link, date: pubDate },
    }));
};
