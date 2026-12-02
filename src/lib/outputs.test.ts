import { describe, expect, it } from "vitest";

import {
  filterByCategory,
  getOutputTabs,
  type Output,
  type OutputSources,
  toOutputs,
} from "./outputs";

type OutputEntry = OutputSources["outputs"][number];
type Article = OutputSources["zenn"][number];

const DATE = new Date("2026-01-01T00:00:00Z");

const EMPTY_SOURCES: OutputSources = {
  talks: [],
  outputs: [],
  zenn: [],
  qiita: [],
  note: [],
};

const createOutputEntry = (
  overrides: Partial<OutputEntry> = {},
): OutputEntry => ({
  title: "Output",
  date: DATE,
  kind: "blog",
  site: "Site",
  url: "https://example.com/output",
  ...overrides,
});

const createArticle = (overrides: Partial<Article> = {}): Article => ({
  title: "Article",
  url: "https://example.com/article",
  date: DATE,
  ...overrides,
});

const createOutput = (
  category: Output["category"],
  date: Date = DATE,
): Output => ({
  title: category,
  url: `https://example.com/${category}`,
  date,
  meta: "Meta",
  category,
});

describe(toOutputs, () => {
  it("shows the role and the event name of a talk with a title", () => {
    expect.hasAssertions();
    expect(
      toOutputs({
        ...EMPTY_SOURCES,
        talks: [
          {
            title: "Talk",
            date: DATE,
            role: "speaker",
            event: { name: "Event", url: "https://example.com/event" },
            featured: false,
          },
        ],
      }),
    ).toStrictEqual([
      {
        title: "Talk",
        url: "https://example.com/event",
        date: DATE,
        meta: "登壇 ・ Event",
        category: "talks",
      },
    ]);
  });

  it("uses the event name as the title of a talk without a title", () => {
    expect.hasAssertions();
    expect(
      toOutputs({
        ...EMPTY_SOURCES,
        talks: [
          {
            date: DATE,
            role: "organizer",
            event: { name: "Event", url: "https://example.com/event" },
            featured: false,
          },
        ],
      }),
    ).toStrictEqual([
      {
        title: "Event",
        url: "https://example.com/event",
        date: DATE,
        meta: "運営",
        category: "talks",
      },
    ]);
  });

  it.each([
    ["blog", "articles"],
    ["media", "media"],
    ["book", "others"],
    ["contribution", "others"],
    ["advent-calendar", "others"],
    ["award", "others"],
  ] as const)("puts the %s kind in the %s category", (kind, category) => {
    expect.hasAssertions();

    const [output] = toOutputs({
      ...EMPTY_SOURCES,
      outputs: [createOutputEntry({ kind })],
    });

    expect(output?.category).toBe(category);
  });

  it("shows the site of an output and keeps its thumbnail", () => {
    expect.hasAssertions();
    expect(
      toOutputs({
        ...EMPTY_SOURCES,
        outputs: [
          createOutputEntry({
            kind: "media",
            thumbnail: "https://example.com/thumbnail.png",
          }),
        ],
      }),
    ).toStrictEqual([
      {
        title: "Output",
        url: "https://example.com/output",
        date: DATE,
        meta: "Site",
        category: "media",
        thumbnail: "https://example.com/thumbnail.png",
      },
    ]);
  });

  it("shows the service name of an article", () => {
    expect.hasAssertions();

    const outputs = toOutputs({
      zenn: [createArticle({ url: "https://example.com/zenn" })],
      qiita: [createArticle({ url: "https://example.com/qiita" })],
      note: [createArticle({ url: "https://example.com/note" })],
      talks: [],
      outputs: [],
    });

    expect(outputs.map(({ meta, category }) => [meta, category])).toStrictEqual(
      [
        ["Zenn", "articles"],
        ["Qiita", "articles"],
        ["note", "articles"],
      ],
    );
  });

  it("omits the thumbnail of an article without one", () => {
    expect.hasAssertions();

    const [withoutThumbnail, withThumbnail] = toOutputs({
      ...EMPTY_SOURCES,
      zenn: [
        createArticle({ date: new Date("2026-02-01T00:00:00Z") }),
        createArticle({ thumbnail: "https://example.com/thumbnail.png" }),
      ],
    });

    expect(withoutThumbnail).not.toHaveProperty("thumbnail");
    expect(withThumbnail?.thumbnail).toBe("https://example.com/thumbnail.png");
  });

  it("sorts the outputs of every source from newest to oldest", () => {
    expect.hasAssertions();

    const outputs = toOutputs({
      ...EMPTY_SOURCES,
      zenn: [createArticle({ date: new Date("2024-01-01T00:00:00Z") })],
      outputs: [createOutputEntry({ date: new Date("2026-01-01T00:00:00Z") })],
      note: [createArticle({ date: new Date("2025-01-01T00:00:00Z") })],
    });

    expect(outputs.map(({ meta }) => meta)).toStrictEqual([
      "Site",
      "note",
      "Zenn",
    ]);
  });
});

describe(filterByCategory, () => {
  it("returns the outputs in the category, keeping their order", () => {
    expect.hasAssertions();

    const newer = createOutput("articles", new Date("2026-01-01T00:00:00Z"));
    const older = createOutput("articles", new Date("2025-01-01T00:00:00Z"));

    expect(
      filterByCategory([newer, createOutput("media"), older], "articles"),
    ).toStrictEqual([newer, older]);
  });
});

describe(getOutputTabs, () => {
  it("counts all the outputs and the outputs in each category", () => {
    expect.hasAssertions();

    const talks = [createOutput("talks")];
    const articles = [createOutput("articles"), createOutput("articles")];
    const media: Output[] = [];
    const others = [createOutput("others")];
    const outputs = [...talks, ...articles, ...media, ...others];

    expect(getOutputTabs(outputs)).toStrictEqual([
      {
        slug: undefined,
        label: "すべて",
        href: "/outputs",
        count: outputs.length,
      },
      { slug: "talks", label: "登壇", href: "/talks", count: talks.length },
      {
        slug: "articles",
        label: "記事",
        href: "/articles",
        count: articles.length,
      },
      {
        slug: "media",
        label: "メディア掲載",
        href: "/media",
        count: media.length,
      },
      {
        slug: "others",
        label: "その他",
        href: "/others",
        count: others.length,
      },
    ]);
  });
});
