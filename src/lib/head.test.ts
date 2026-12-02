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
  it.each([
    ["/", "https://example.com/"],
    ["/talks", "https://example.com/talks"],
    ["/talks.html", "https://example.com/talks"],
    ["/index", "https://example.com/"],
    ["/index.html", "https://example.com/"],
    ["/docs/index.html", "https://example.com/docs/"],
  ])("normalizes %s to %s", (pathname, expected) => {
    expect.hasAssertions();
    expect(getCanonicalUrl(pathname, SITE).href).toBe(expected);
  });

  it("keeps the words that only contain index or html", () => {
    expect.hasAssertions();
    expect(getCanonicalUrl("/indexes", SITE).href).toBe(
      "https://example.com/indexes",
    );
    expect(getCanonicalUrl("/html", SITE).href).toBe(
      "https://example.com/html",
    );
  });
});
