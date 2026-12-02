import { describe, expect, it } from "vitest";

import { toHomeContents } from "./home";
import type { Output } from "./outputs";
import type { Talk } from "./talks";

const NOW = new Date("2026-06-01T00:00:00Z");

const talk = (
  overrides: Partial<Pick<Talk, "role" | "date" | "featured">> = {},
): { data: Pick<Talk, "role" | "date" | "featured"> } => ({
  data: {
    role: "speaker",
    date: new Date("2026-01-01T00:00:00Z"),
    featured: false,
    ...overrides,
  },
});

const output = (
  category: Output["category"],
  url: string,
  date: Date,
): Output => ({ title: url, url, date, meta: "Meta", category });

describe(toHomeContents, () => {
  it("counts the past talks as a speaker", () => {
    expect.hasAssertions();

    const pastTalks = [talk()];

    const { talkCount } = toHomeContents({
      talks: [
        ...pastTalks,
        talk({ role: "organizer" }),
        talk({ date: new Date("2026-07-01T00:00:00Z") }),
      ],
      outputs: [],
      featuredArticleUrls: [],
      now: NOW,
    });

    expect(talkCount).toBe(pastTalks.length);
  });

  it("returns the featured talks from newest to oldest", () => {
    expect.hasAssertions();

    const older = talk({
      date: new Date("2025-01-01T00:00:00Z"),
      featured: true,
    });
    const newer = talk({
      date: new Date("2026-01-01T00:00:00Z"),
      featured: true,
    });

    const { featuredTalks } = toHomeContents({
      talks: [older, talk(), newer],
      outputs: [],
      featuredArticleUrls: [],
      now: NOW,
    });

    expect(featuredTalks).toStrictEqual([newer, older]);
  });

  it("counts the articles in the same way as the articles page", () => {
    expect.hasAssertions();

    const articles = [
      output("articles", "https://example.com/1", NOW),
      output("articles", "https://example.com/2", NOW),
    ];

    const { articleCount } = toHomeContents({
      talks: [],
      outputs: [
        ...articles,
        output("media", "https://example.com/3", NOW),
        output("talks", "https://example.com/4", NOW),
      ],
      featuredArticleUrls: [],
      now: NOW,
    });

    expect(articleCount).toBe(articles.length);
  });

  it("returns only the media outputs", () => {
    expect.hasAssertions();

    const media = output("media", "https://example.com/media", NOW);

    const contents = toHomeContents({
      talks: [],
      outputs: [output("articles", "https://example.com/1", NOW), media],
      featuredArticleUrls: [],
      now: NOW,
    });

    expect(contents.media).toStrictEqual([media]);
  });

  it("returns the featured articles from newest to oldest", () => {
    expect.hasAssertions();

    const older = output(
      "articles",
      "https://example.com/older",
      new Date("2025-01-01T00:00:00Z"),
    );
    const newer = output(
      "articles",
      "https://example.com/newer",
      new Date("2026-01-01T00:00:00Z"),
    );
    const notFeatured = output("articles", "https://example.com/other", NOW);

    const { featuredArticles } = toHomeContents({
      talks: [],
      outputs: [notFeatured, older, newer],
      featuredArticleUrls: [older.url, newer.url],
      now: NOW,
    });

    expect(featuredArticles).toStrictEqual([newer, older]);
  });

  it("does not pick a featured article from the other categories", () => {
    expect.hasAssertions();
    expect(() =>
      toHomeContents({
        talks: [],
        outputs: [output("media", "https://example.com/media", NOW)],
        featuredArticleUrls: ["https://example.com/media"],
        now: NOW,
      }),
    ).toThrow("Featured article not found: https://example.com/media");
  });
});
