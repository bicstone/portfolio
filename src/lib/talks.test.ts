import { describe, expect, it } from "vitest";

import { pickNextAndLatest } from "./talks";

const toTalk = (date: string): { data: { date: Date } } => ({
  data: { date: new Date(date) },
});

describe(pickNextAndLatest, () => {
  it("picks the closest upcoming talk and the most recent past talk", () => {
    expect.hasAssertions();

    const talks = [
      toTalk("2026-12-10T00:00:00Z"),
      toTalk("2026-12-01T00:00:00Z"),
      toTalk("2026-11-01T00:00:00Z"),
      toTalk("2026-11-22T00:00:00Z"),
    ];

    expect(
      pickNextAndLatest(talks, new Date("2026-11-30T00:00:00Z")),
    ).toStrictEqual({
      next: toTalk("2026-12-01T00:00:00Z"),
      latest: toTalk("2026-11-22T00:00:00Z"),
    });
  });

  it("returns undefined when there is no upcoming talk", () => {
    expect.hasAssertions();
    expect(
      pickNextAndLatest(
        [toTalk("2026-11-22T00:00:00Z")],
        new Date("2026-11-30T00:00:00Z"),
      ),
    ).toStrictEqual({
      next: undefined,
      latest: toTalk("2026-11-22T00:00:00Z"),
    });
  });
});
