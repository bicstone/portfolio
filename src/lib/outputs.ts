import { type CollectionEntry, getCollection } from "astro:content";

import { byDateDesc } from "./date";

// 日付・役割・媒体名などを1行に並べるときの区切り
export const META_SEPARATOR = " ・ ";

export const OUTPUT_CATEGORIES = [
  { slug: "talks", label: "登壇", href: "/talks" },
  { slug: "articles", label: "記事", href: "/articles" },
  { slug: "media", label: "メディア掲載", href: "/media" },
  { slug: "others", label: "その他", href: "/others" },
] as const;

export type OutputCategory = (typeof OUTPUT_CATEGORIES)[number]["slug"];

export interface Output {
  title: string;
  url: string;
  date: Date;
  meta: string;
  category: OutputCategory;
  thumbnail?: string;
}

const KIND_CATEGORIES: Record<
  CollectionEntry<"outputs">["data"]["kind"],
  OutputCategory
> = {
  blog: "articles",
  media: "media",
  book: "others",
  contribution: "others",
  "advent-calendar": "others",
  award: "others",
};

export const getOutputs = async (): Promise<Output[]> => {
  const [talks, outputs, zenn, qiita, note] = await Promise.all([
    getCollection("talks"),
    getCollection("outputs"),
    getCollection("zenn"),
    getCollection("qiita"),
    getCollection("note"),
  ]);

  return [
    ...talks.map(({ data: { title, date, role, event } }) => {
      const roleName = role === "organizer" ? "運営" : "登壇";
      return {
        title: title ?? event.name,
        url: event.url,
        date,
        meta:
          title === undefined
            ? roleName
            : `${roleName}${META_SEPARATOR}${event.name}`,
        category: "talks" as const,
      };
    }),
    ...outputs.map(({ data: { title, date, kind, site, url, thumbnail } }) => ({
      title,
      url,
      date,
      meta: site,
      category: KIND_CATEGORIES[kind],
      ...(thumbnail === undefined ? {} : { thumbnail }),
    })),
    ...zenn.map(({ data: { title, date, url } }) => ({
      title,
      url,
      date,
      meta: "Zenn",
      category: "articles" as const,
    })),
    ...qiita.map(({ data: { title, date, url } }) => ({
      title,
      url,
      date,
      meta: "Qiita",
      category: "articles" as const,
    })),
    ...note.map(({ data: { title, date, url } }) => ({
      title,
      url,
      date,
      meta: "note",
      category: "articles" as const,
    })),
  ].toSorted(byDateDesc);
};
