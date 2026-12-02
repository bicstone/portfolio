import { describe, expect, it } from "vitest";

import { getEventUrl, parseWithUrlId } from "./yaml";

const parse = parseWithUrlId((entry) => entry["url"]);

describe(parseWithUrlId, () => {
  it("uses the URL of each entry as its id", () => {
    expect.hasAssertions();
    expect(
      parse("- title: First\n  url: https://example.com/1\n"),
    ).toStrictEqual([
      {
        title: "First",
        url: "https://example.com/1",
        id: "https://example.com/1",
      },
    ]);
  });

  it("throws when two entries have the same URL", () => {
    expect.hasAssertions();
    expect(() =>
      parse("- url: https://example.com/1\n- url: https://example.com/1\n"),
    ).toThrow("Duplicate URL: https://example.com/1");
  });

  it("throws when the top level is not an array", () => {
    expect.hasAssertions();
    expect(() => parse("url: https://example.com/1\n")).toThrow(
      "The top level of the YAML file must be an array",
    );
  });
});

describe(getEventUrl, () => {
  it("returns the URL of the event", () => {
    expect.hasAssertions();
    expect(getEventUrl({ event: { url: "https://example.com/event" } })).toBe(
      "https://example.com/event",
    );
  });

  it("returns undefined when the entry has no event", () => {
    expect.hasAssertions();
    expect(getEventUrl({ event: null })).toBeUndefined();
    expect(getEventUrl({})).toBeUndefined();
  });
});
