import { describe, expect, it } from "vitest";

import { toHomeContents } from "./home";
import type { Output } from "./outputs";
import type { Talk } from "./talks";

interface TalkEntry {
  data: Pick<Talk, "date" | "featured">;
}

const NOW = new Date("2026-06-01T00:00:00Z");
const PAST = new Date("2026-01-01T00:00:00Z");
const FUTURE = new Date("2026-07-01T00:00:00Z");

const talk = (data: Partial<TalkEntry["data"]> = {}): TalkEntry => ({
  data: { date: PAST, featured: false, ...data },
});

const output = (
  category: Output["category"],
  url: string,
  date: Date = PAST,
): Output => ({ title: url, url, date, meta: "Meta", category });

// 件数の数え方や抽出の細かい条件は talks.test.ts と outputs.test.ts で確かめる
describe(toHomeContents, () => {
  it("builds the contents of the home page from the talks and the outputs", () => {
    expect.hasAssertions();

    const featuredTalk = talk({ featured: true });
    const pastTalks = [featuredTalk];
    const articles = [output("articles", "https://example.com/article")];
    const media = output("media", "https://example.com/media");
    const notFeaturedMedia = output(
      "media",
      "https://example.com/not-featured-media",
    );

    expect(
      toHomeContents({
        talks: [...pastTalks, talk({ date: FUTURE })],
        outputs: [
          ...articles,
          media,
          notFeaturedMedia,
          output("talks", "https://example.com/talk"),
        ],
        featuredArticleUrls: articles.map(({ url }) => url),
        featuredMediaUrls: [media.url],
        now: NOW,
      }),
    ).toStrictEqual({
      talkCount: pastTalks.length,
      articleCount: articles.length + [media, notFeaturedMedia].length,
      featuredTalks: [featuredTalk],
      featuredMedia: [media],
      featuredArticles: articles,
    });
  });

  it("sorts the featured articles and media from newest to oldest, not in the order of the URLs", () => {
    expect.hasAssertions();

    const OLDER = new Date("2025-01-01T00:00:00Z");
    const olderArticle = output("articles", "https://example.com/a1", OLDER);
    const newerArticle = output("articles", "https://example.com/a2");
    const olderMedia = output("media", "https://example.com/m1", OLDER);
    const newerMedia = output("media", "https://example.com/m2");

    const { featuredArticles, featuredMedia } = toHomeContents({
      talks: [],
      outputs: [olderArticle, newerArticle, olderMedia, newerMedia],
      featuredArticleUrls: [olderArticle.url, newerArticle.url],
      featuredMediaUrls: [olderMedia.url, newerMedia.url],
      now: NOW,
    });

    expect(featuredArticles).toStrictEqual([newerArticle, olderArticle]);
    expect(featuredMedia).toStrictEqual([newerMedia, olderMedia]);
  });

  it("does not pick a featured article from the other categories", () => {
    expect.hasAssertions();
    expect(() =>
      toHomeContents({
        talks: [],
        outputs: [output("media", "https://example.com/media")],
        featuredArticleUrls: ["https://example.com/media"],
        featuredMediaUrls: [],
        now: NOW,
      }),
    ).toThrow("Featured item not found: https://example.com/media");
  });

  it("does not pick featured media from the other categories", () => {
    expect.hasAssertions();
    expect(() =>
      toHomeContents({
        talks: [],
        outputs: [output("articles", "https://example.com/article")],
        featuredArticleUrls: [],
        featuredMediaUrls: ["https://example.com/article"],
        now: NOW,
      }),
    ).toThrow("Featured item not found: https://example.com/article");
  });
});
