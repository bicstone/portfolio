import { describe, expect, it } from "vitest";

import { pickByUrls } from "./articles";

const items = [
  { url: "https://example.com/1", title: "First" },
  { url: "https://example.com/2", title: "Second" },
];

describe(pickByUrls, () => {
  it("returns the items in the order of the URLs", () => {
    expect.hasAssertions();
    expect(
      pickByUrls(["https://example.com/2", "https://example.com/1"], items),
    ).toStrictEqual([
      { url: "https://example.com/2", title: "Second" },
      { url: "https://example.com/1", title: "First" },
    ]);
  });

  it("throws when an item is not found", () => {
    expect.hasAssertions();
    expect(() => pickByUrls(["https://example.com/3"], items)).toThrow(
      "Featured article not found: https://example.com/3",
    );
  });
});
