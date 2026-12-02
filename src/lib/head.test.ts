import { describe, expect, it } from "vitest";

import { getCanonicalUrl, getFullTitle } from "./head";
import { SITE_TITLE } from "./site";

const SITE = new URL("https://example.com");

describe(getFullTitle, () => {
  it("returns the site title when the page has no title", () => {
    expect.hasAssertions();
    expect(getFullTitle(undefined)).toBe(SITE_TITLE);
  });

  it("puts the page title before the site title", () => {
    expect.hasAssertions();
    expect(getFullTitle("登壇")).toBe(`登壇 - ${SITE_TITLE}`);
  });
});

describe(getCanonicalUrl, () => {
  // ビルドでは .html 付き、開発サーバーでは .html なしのパスが渡る
  it.each([
    ["/index.html", "https://example.com/"],
    ["/talks.html", "https://example.com/talks"],
    ["/", "https://example.com/"],
    ["/talks", "https://example.com/talks"],
  ])("turns %s into %s", (pathname, expected) => {
    expect.hasAssertions();
    expect(getCanonicalUrl(pathname, SITE).href).toBe(expected);
  });
});
