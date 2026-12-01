import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";
import { parse } from "yaml";

import { remoteLoader } from "./loaders/remote";
import { fetchRssEntries } from "./loaders/rss";

const parseWithUrlId =
  (getUrl: (entry: Record<string, unknown>) => unknown) =>
  (text: string): Array<Record<string, unknown>> => {
    const entries: unknown = parse(text, { customTags: ["timestamp"] });
    if (!Array.isArray(entries)) {
      throw new TypeError("The top level of the YAML file must be an array");
    }
    const ids = new Set<unknown>();
    return entries.map((entry: Record<string, unknown>) => {
      const id = getUrl(entry);
      if (ids.has(id)) {
        throw new Error(`Duplicate URL: ${String(id)}`);
      }
      ids.add(id);
      return { ...entry, id };
    });
  };

const getEventUrl = (entry: Record<string, unknown>): unknown => {
  const { event } = entry;
  return typeof event === "object" && event !== null && "url" in event
    ? event.url
    : undefined;
};

const talks = defineCollection({
  loader: file("src/data/talks.yaml", {
    parser: parseWithUrlId(getEventUrl),
  }),
  schema: z.object({
    title: z.string().optional(),
    date: z.date(),
    role: z.enum(["speaker", "organizer"]),
    event: z.object({
      name: z.string(),
      url: z.url(),
    }),
    slides: z.url().optional(),
    video: z.url().optional(),
    featured: z.boolean().default(false),
    thumbnail: z.url().optional(),
  }),
});

const outputs = defineCollection({
  loader: file("src/data/outputs.yaml", {
    parser: parseWithUrlId((entry) => entry["url"]),
  }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    kind: z.enum([
      "media",
      "blog",
      "book",
      "contribution",
      "advent-calendar",
      "award",
    ]),
    site: z.string(),
    url: z.url(),
    thumbnail: z.url().optional(),
  }),
});

const articleSchema = z.object({
  title: z.string(),
  url: z.url(),
  date: z.date(),
  thumbnail: z.url().optional(),
});

const zenn = defineCollection({
  loader: remoteLoader(
    "zenn",
    async () => await fetchRssEntries("https://zenn.dev/bicstone/feed?all=1"),
  ),
  schema: articleSchema,
});

const qiita = defineCollection({
  loader: file("src/data/qiita.yaml", {
    parser: parseWithUrlId((entry) => entry["url"]),
  }),
  schema: articleSchema,
});

const note = defineCollection({
  loader: remoteLoader(
    "note",
    // サムネイルのない投稿はつぶやきなので除外する
    async () =>
      await fetchRssEntries(
        "https://note.com/bicstone/rss",
        (item) => item["media:thumbnail"] !== undefined,
      ),
  ),
  schema: articleSchema,
});

const featuredArticles = defineCollection({
  loader: file("src/data/featured-articles.yaml", {
    parser: parseWithUrlId((entry) => entry["url"]),
  }),
  schema: z.object({
    url: z.url(),
  }),
});

export const collections = {
  talks,
  outputs,
  zenn,
  qiita,
  note,
  featuredArticles,
};
