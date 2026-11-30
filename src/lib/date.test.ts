import { describe, expect, it } from "vitest";

import { countFullYears, formatMonthDay, groupByYear } from "./date";

describe(formatMonthDay, () => {
  it("formats the date in Japan time", () => {
    expect.hasAssertions();
    expect(formatMonthDay(new Date("2025-12-31T15:00:00Z"))).toBe("01.01");
  });
});

describe(groupByYear, () => {
  it("groups the items by year in Japan time, keeping their order", () => {
    expect.hasAssertions();

    const dates = [
      new Date("2025-12-31T15:00:00Z"),
      new Date("2025-12-31T14:59:59Z"),
      new Date("2025-01-01T00:00:00Z"),
    ];

    expect(groupByYear(dates, (date) => date)).toStrictEqual([
      { year: "2026", items: [new Date("2025-12-31T15:00:00Z")] },
      {
        year: "2025",
        items: [
          new Date("2025-12-31T14:59:59Z"),
          new Date("2025-01-01T00:00:00Z"),
        ],
      },
    ]);
  });
});

describe(countFullYears, () => {
  it("counts the years that have fully passed in Japan time", () => {
    expect.hasAssertions();

    const from = new Date("2019-02-01T00:00:00+09:00");
    const yearsBeforeAnniversary = 6;
    const yearsOnAnniversary = 7;

    expect(
      [
        new Date("2026-01-31T23:59:59+09:00"),
        new Date("2026-02-01T00:00:00+09:00"),
      ].map((to) => countFullYears(from, to)),
    ).toStrictEqual([yearsBeforeAnniversary, yearsOnAnniversary]);
  });
});
