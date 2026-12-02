import { describe, expect, it } from "vitest";

import { createSecurityTxt } from "./security-txt";

const NOW = new Date("2026-01-01T00:00:00Z");
const ONE_YEAR_LATER = new Date("2027-01-01T00:00:00Z");

const getField = (text: string, name: string): string | undefined =>
  text
    .split("\n")
    .find((line) => line.startsWith(`${name}: `))
    ?.slice(`${name}: `.length);

describe(createSecurityTxt, () => {
  // RFC 9116 では Contact と Expires が必須で、Expires は1年未満が推奨されている
  it("has a contact and expires within a year", () => {
    expect.hasAssertions();

    const text = createSecurityTxt(NOW);
    const expires = new Date(getField(text, "Expires") ?? "");

    expect(getField(text, "Contact")).toBeDefined();
    expect(expires > NOW && expires < ONE_YEAR_LATER).toBe(true);
  });
});
