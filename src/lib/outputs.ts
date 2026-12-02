import type { CollectionEntry } from "astro:content";

import { byDateDesc } from "./date";
import { joinMeta } from "./meta";
import { getTalkTitles, ROLE_LABELS, type Talk } from "./talks";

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

type OutputEntry = CollectionEntry<"outputs">["data"];
type Article = CollectionEntry<"zenn">["data"];

export interface OutputSources {
  talks: Talk[];
  outputs: OutputEntry[];
  zenn: Article[];
  qiita: Article[];
  note: Article[];
}

const KIND_CATEGORIES: Record<OutputEntry["kind"], OutputCategory> = {
  blog: "articles",
  media: "media",
  book: "others",
  contribution: "others",
  "advent-calendar": "others",
  award: "others",
};

const ARTICLE_SITES = {
  zenn: "Zenn",
  qiita: "Qiita",
  note: "note",
} as const satisfies Record<
  keyof Omit<OutputSources, "talks" | "outputs">,
  string
>;

const withThumbnail = (
  thumbnail: string | undefined,
): Pick<Output, "thumbnail"> => (thumbnail === undefined ? {} : { thumbnail });

const fromTalk = (talk: Talk): Output => {
  const { heading, eventName } = getTalkTitles(talk);
  return {
    title: heading,
    url: talk.event.url,
    date: talk.date,
    meta: joinMeta(ROLE_LABELS[talk.role], eventName),
    category: "talks",
  };
};

const fromOutputEntry = ({
  title,
  date,
  kind,
  site,
  url,
  thumbnail,
}: OutputEntry): Output => ({
  title,
  url,
  date,
  meta: site,
  category: KIND_CATEGORIES[kind],
  ...withThumbnail(thumbnail),
});

const fromArticles = (articles: Article[], site: string): Output[] =>
  articles.map(({ title, date, url, thumbnail }) => ({
    title,
    url,
    date,
    meta: site,
    category: "articles",
    ...withThumbnail(thumbnail),
  }));

export const toOutputs = ({
  talks,
  outputs,
  zenn,
  qiita,
  note,
}: OutputSources): Output[] =>
  [
    ...talks.map(fromTalk),
    ...outputs.map(fromOutputEntry),
    ...fromArticles(zenn, ARTICLE_SITES.zenn),
    ...fromArticles(qiita, ARTICLE_SITES.qiita),
    ...fromArticles(note, ARTICLE_SITES.note),
  ].toSorted(byDateDesc);

export const filterByCategory = (
  outputs: Output[],
  category: OutputCategory,
): Output[] => outputs.filter((output) => output.category === category);

export interface OutputTab {
  slug: OutputCategory | undefined;
  label: string;
  href: string;
  count: number;
}

const ALL_OUTPUTS_TAB = {
  slug: undefined,
  label: "すべて",
  href: "/outputs",
} as const;

export const getOutputTabs = (outputs: Output[]): OutputTab[] =>
  [ALL_OUTPUTS_TAB, ...OUTPUT_CATEGORIES].map((tab) => ({
    ...tab,
    count:
      tab.slug === undefined
        ? outputs.length
        : filterByCategory(outputs, tab.slug).length,
  }));
