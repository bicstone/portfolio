import { describe, expect, it, vi } from "vitest";

import { fetchRssEntries, parseRss } from "./rss";

const PUB_DATE = "Mon, 22 Dec 2025 03:00:00 GMT";

const toRss = (items: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>feed</title>${items}</channel></rss>`;

const toItem = (title: string, link: string): string =>
  `<item><title><![CDATA[${title}]]></title><link>${link}</link><pubDate>${PUB_DATE}</pubDate></item>`;

describe(parseRss, () => {
  it("returns the items", () => {
    expect.hasAssertions();

    const xml = toRss(
      toItem("First", "https://example.com/1") +
        toItem("Second", "https://example.com/2"),
    );

    expect(parseRss(xml)).toStrictEqual([
      {
        title: "First",
        link: "https://example.com/1",
        pubDate: new Date(PUB_DATE),
      },
      {
        title: "Second",
        link: "https://example.com/2",
        pubDate: new Date(PUB_DATE),
      },
    ]);
  });

  it("returns a single item as an array", () => {
    expect.hasAssertions();
    expect(
      parseRss(toRss(toItem("Only", "https://example.com/1"))),
    ).toStrictEqual([
      {
        title: "Only",
        link: "https://example.com/1",
        pubDate: new Date(PUB_DATE),
      },
    ]);
  });

  it("keeps numeric titles as strings", () => {
    expect.hasAssertions();
    expect(
      parseRss(toRss(toItem("007", "https://example.com/1"))),
    ).toStrictEqual([
      {
        title: "007",
        link: "https://example.com/1",
        pubDate: new Date(PUB_DATE),
      },
    ]);
  });

  it("returns an empty array when there are no items", () => {
    expect.hasAssertions();
    expect(parseRss(toRss(""))).toStrictEqual([]);
  });
});

describe(fetchRssEntries, () => {
  it("converts the items of the feed into entries", async () => {
    expect.hasAssertions();

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(toRss(toItem("Article", "https://example.com/1"))),
      );

    await expect(
      fetchRssEntries("https://example.com/feed"),
    ).resolves.toStrictEqual([
      {
        id: "https://example.com/1",
        data: {
          title: "Article",
          url: "https://example.com/1",
          date: new Date(PUB_DATE),
        },
      },
    ]);
    expect(fetchMock.mock.calls.map(([input]) => input)).toStrictEqual([
      "https://example.com/feed",
    ]);
  });

  it("returns only the items that are included", async () => {
    expect.hasAssertions();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        toRss(
          toItem("With thumbnail", "https://example.com/1").replace(
            "</item>",
            "<media:thumbnail>https://example.com/1.png</media:thumbnail></item>",
          ) + toItem("Without thumbnail", "https://example.com/2"),
        ),
      ),
    );

    await expect(
      fetchRssEntries(
        "https://example.com/feed",
        (item) => item["media:thumbnail"] !== undefined,
      ),
    ).resolves.toStrictEqual([
      {
        id: "https://example.com/1",
        data: {
          title: "With thumbnail",
          url: "https://example.com/1",
          date: new Date(PUB_DATE),
          thumbnail: "https://example.com/1.png",
        },
      },
    ]);
  });

  it("uses an enclosure or a media thumbnail as the thumbnail", async () => {
    expect.hasAssertions();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        toRss(
          toItem("Enclosure", "https://example.com/1").replace(
            "</item>",
            '<enclosure url="https://example.com/1.png" length="0" type="false" /></item>',
          ) +
            toItem("Media thumbnail", "https://example.com/2").replace(
              "</item>",
              "<media:thumbnail>https://example.com/2.png</media:thumbnail></item>",
            ),
        ),
      ),
    );

    await expect(
      fetchRssEntries("https://example.com/feed"),
    ).resolves.toStrictEqual([
      {
        id: "https://example.com/1",
        data: {
          title: "Enclosure",
          url: "https://example.com/1",
          date: new Date(PUB_DATE),
          thumbnail: "https://example.com/1.png",
        },
      },
      {
        id: "https://example.com/2",
        data: {
          title: "Media thumbnail",
          url: "https://example.com/2",
          date: new Date(PUB_DATE),
          thumbnail: "https://example.com/2.png",
        },
      },
    ]);
  });
});
