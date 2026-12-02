import { describe, expect, it } from "vitest";

import {
  collectStyleHashes,
  extractInlineStyles,
  formatHeaderRules,
  hasExternalStylesheet,
  toCspHash,
} from "./cloudflare-headers";

const CLOUDFLARE_LINE_LIMIT = 2000;
const CLOUDFLARE_RULE_LIMIT = 100;
const TOO_LONG_LINE = 2001;
const TOO_MANY_RULES = 101;
const HEADER_LINE_PREFIX = "  X-Long: ";

const createRules = (
  count: number,
): Array<{ pattern: string; headers: Record<string, string> }> =>
  Array.from({ length: count }, (_, index) => ({
    pattern: `/${String(index)}`,
    headers: { "X-Frame-Options": "DENY" },
  }));

const createRuleWithLine = (
  length: number,
): { pattern: string; headers: Record<string, string> } => ({
  pattern: "/*",
  headers: { "X-Long": "a".repeat(length - HEADER_LINE_PREFIX.length) },
});

describe(extractInlineStyles, () => {
  it("returns the content of every style element as is", () => {
    expect.hasAssertions();

    const html =
      '<head><style>body{color:red}</style><style media="print">\n a{}\n</style></head><body><style></style></body>';

    expect(extractInlineStyles(html)).toStrictEqual([
      "body{color:red}",
      "\n a{}\n",
      "",
    ]);
  });

  it("returns an empty array when there is no style element", () => {
    expect.hasAssertions();
    expect(extractInlineStyles("<p>hello</p>")).toStrictEqual([]);
  });
});

describe(hasExternalStylesheet, () => {
  it("detects a link element for a stylesheet", () => {
    expect.hasAssertions();
    expect(
      hasExternalStylesheet('<link rel="stylesheet" href="/_astro/a.css">'),
    ).toBe(true);
    expect(hasExternalStylesheet("<link href=/a.css rel=stylesheet>")).toBe(
      true,
    );
  });

  it("ignores link elements that are not stylesheets", () => {
    expect.hasAssertions();
    expect(hasExternalStylesheet('<link rel="icon" href="/favicon.ico">')).toBe(
      false,
    );
  });
});

describe(toCspHash, () => {
  it("returns a CSP source of the SHA-256 hash in base64", () => {
    expect.hasAssertions();
    expect(toCspHash("body{color:red}")).toBe(
      "'sha256-FcQqt3aNlV7AZnGV4zkQRVeCeJOxbMPnQSx258L803E='",
    );
  });

  it("hashes non-ASCII characters as UTF-8", () => {
    expect.hasAssertions();
    expect(toCspHash('a::before{content:"→"}')).toBe(
      "'sha256-vHOvKk0vrO3O+AWxv0lLGlYEkUgEA/HNGFfZpY1fhLc='",
    );
  });
});

describe(collectStyleHashes, () => {
  it("returns the hashes of the inline styles without duplicates, in a fixed order", () => {
    expect.hasAssertions();

    const pages = [
      { file: "a.html", html: "<style>a{}</style><style>b{}</style>" },
      { file: "b.html", html: "<style>b{}</style>" },
    ];

    expect(collectStyleHashes(pages)).toStrictEqual(
      [toCspHash("a{}"), toCspHash("b{}")].toSorted(),
    );
  });

  it("throws with the file name when a page links an external stylesheet", () => {
    expect.hasAssertions();
    expect(() =>
      collectStyleHashes([
        { file: "a.html", html: "<style>a{}</style>" },
        { file: "b.html", html: '<link rel="stylesheet" href="/b.css">' },
      ]),
    ).toThrow("b.html links an external stylesheet");
  });

  it("throws when no page has an inline style", () => {
    expect.hasAssertions();
    expect(() =>
      collectStyleHashes([{ file: "a.html", html: "<p>hello</p>" }]),
    ).toThrow("No inline style found");
  });
});

describe(formatHeaderRules, () => {
  it("formats the rules in the Cloudflare _headers syntax", () => {
    expect.hasAssertions();
    expect(
      formatHeaderRules([
        {
          pattern: "/*",
          headers: { "Cache-Control": "no-cache", "X-Frame-Options": "DENY" },
        },
        {
          pattern: "/_astro/*",
          detach: ["Cache-Control"],
          headers: { "Cache-Control": "immutable" },
        },
      ]),
    ).toBe(
      "/*\n  Cache-Control: no-cache\n  X-Frame-Options: DENY\n\n/_astro/*\n  ! Cache-Control\n  Cache-Control: immutable\n",
    );
  });

  it("accepts the rules up to the Cloudflare limits", () => {
    expect.hasAssertions();
    expect(() =>
      formatHeaderRules([createRuleWithLine(CLOUDFLARE_LINE_LIMIT)]),
    ).not.toThrow();
    expect(() =>
      formatHeaderRules(createRules(CLOUDFLARE_RULE_LIMIT)),
    ).not.toThrow();
  });

  it("throws when a line exceeds the Cloudflare limit of 2,000 characters", () => {
    expect.hasAssertions();
    expect(() =>
      formatHeaderRules([createRuleWithLine(TOO_LONG_LINE)]),
    ).toThrow("exceeds 2000 characters (2001)");
  });

  it("throws when there are more rules than the Cloudflare limit of 100", () => {
    expect.hasAssertions();
    expect(() => formatHeaderRules(createRules(TOO_MANY_RULES))).toThrow(
      "up to 100 rules, but got 101",
    );
  });
});
