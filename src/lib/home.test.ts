import { describe, expect, it } from "vitest";

import { toHomeContents } from "./home";
import type { Output } from "./outputs";
import type { Talk } from "./talks";

interface TalkEntry {
  data: Pick<Talk, "role" | "date" | "featured">;
}

const NOW = new Date("2026-06-01T00:00:00Z");
const PAST = new Date("2026-01-01T00:00:00Z");
const FUTURE = new Date("2026-07-01T00:00:00Z");

const talk = (data: Partial<TalkEntry["data"]> = {}): TalkEntry => ({
  data: { role: "speaker", date: PAST, featured: false, ...data },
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

    expect(
      toHomeContents({
        talks: [...pastTalks, talk({ date: FUTURE })],
        outputs: [
          ...articles,
          media,
          output("talks", "https://example.com/talk"),
        ],
        featuredArticleUrls: articles.map(({ url }) => url),
        now: NOW,
      }),
    ).toStrictEqual({
      talkCount: pastTalks.length,
      articleCount: articles.length,
      featuredTalks: [featuredTalk],
      media: [media],
      featuredArticles: articles,
    });
  });

  it("sorts the featured articles from newest to oldest, not in the order of the URLs", () => {
    expect.hasAssertions();

    const older = output(
      "articles",
      "https://example.com/older",
      new Date("2025-01-01T00:00:00Z"),
    );
    const newer = output("articles", "https://example.com/newer");

    const { featuredArticles } = toHomeContents({
      talks: [],
      outputs: [older, newer],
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
        outputs: [output("media", "https://example.com/media")],
        featuredArticleUrls: ["https://example.com/media"],
        now: NOW,
      }),
    ).toThrow("Featured article not found: https://example.com/media");
  });
});
