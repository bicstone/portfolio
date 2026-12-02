import { describe, expect, it } from "vitest";

import {
  extractInlineStyles,
  hasExternalStylesheet,
  injectStyleHashes,
  STYLE_HASHES_PLACEHOLDER,
  toCspHash,
} from "./inline-style-csp";

const CLOUDFLARE_LINE_LIMIT = 2000;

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

describe(injectStyleHashes, () => {
  const headers = `/*\n  Content-Security-Policy: default-src 'none'; style-src ${STYLE_HASHES_PLACEHOLDER}; base-uri 'none'\n`;

  it("replaces the placeholder with the hashes separated by spaces", () => {
    expect.hasAssertions();
    expect(injectStyleHashes(headers, ["'sha256-a'", "'sha256-b'"])).toBe(
      "/*\n  Content-Security-Policy: default-src 'none'; style-src 'sha256-a' 'sha256-b'; base-uri 'none'\n",
    );
  });

  it("throws when there is no hash", () => {
    expect.hasAssertions();
    expect(() => injectStyleHashes(headers, [])).toThrow(
      "No inline style hashes",
    );
  });

  it("throws when the placeholder is missing", () => {
    expect.hasAssertions();
    expect(() =>
      injectStyleHashes("/*\n  X-Frame-Options: DENY\n", ["'sha256-a'"]),
    ).toThrow(`_headers must contain ${STYLE_HASHES_PLACEHOLDER}`);
  });

  it("throws when the placeholder appears more than once", () => {
    expect.hasAssertions();
    expect(() =>
      injectStyleHashes(`${headers}${headers}`, ["'sha256-a'"]),
    ).toThrow("only once");
  });

  it("throws when a line exceeds the Cloudflare limit of 2,000 characters", () => {
    expect.hasAssertions();
    expect(() =>
      injectStyleHashes(headers, [
        `'sha256-${"a".repeat(CLOUDFLARE_LINE_LIMIT)}'`,
      ]),
    ).toThrow("exceeds 2000 characters");
  });
});
