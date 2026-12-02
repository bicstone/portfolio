import { describe, expect, it } from "vitest";

import {
  extractInlineStyles,
  formatHeaderRules,
  hasExternalStylesheet,
  toCspHash,
} from "./cloudflare-headers";

const CLOUDFLARE_LINE_LIMIT = 2000;
const TOO_MANY_RULES = 101;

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

  it("throws when a line exceeds the Cloudflare limit of 2,000 characters", () => {
    expect.hasAssertions();
    expect(() =>
      formatHeaderRules([
        {
          pattern: "/*",
          headers: { "X-Long": "a".repeat(CLOUDFLARE_LINE_LIMIT) },
        },
      ]),
    ).toThrow("exceeds 2000 characters");
  });

  it("throws when there are more rules than the Cloudflare limit of 100", () => {
    expect.hasAssertions();

    const rules = Array.from({ length: TOO_MANY_RULES }, (_, index) => ({
      pattern: `/${String(index)}`,
      headers: { "X-Frame-Options": "DENY" },
    }));

    expect(() => formatHeaderRules(rules)).toThrow(
      "up to 100 rules, but got 101",
    );
  });
});
