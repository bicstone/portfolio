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
            enclosure: z.object({ "@_url": z.url() }).optional(),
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
  ignoreAttributes: false,
  parseTagValue: false,
  isArray: (tagName) => tagName === "item",
});

export const parseRss = (xml: string): RssItem[] => {
  const parsed: unknown = parser.parse(xml);
  return rssSchema.parse(parsed).rss.channel.item;
};

// ZennのRSSはenclosureのtypeが"false"になっているので、typeを見ずに画像として扱う
const getThumbnail = ({
  enclosure,
  "media:thumbnail": mediaThumbnail,
}: RssItem): string | undefined => enclosure?.["@_url"] ?? mediaThumbnail;

export const fetchRssEntries = async (
  url: string,
  include: (item: RssItem) => boolean = () => true,
): Promise<RemoteEntry[]> => {
  const response = await fetchOk(url);
  return parseRss(await response.text())
    .filter(include)
    .map((item) => {
      const thumbnail = getThumbnail(item);
      return {
        id: item.link,
        data: {
          title: item.title,
          url: item.link,
          date: item.pubDate,
          ...(thumbnail === undefined ? {} : { thumbnail }),
        },
      };
    });
};
