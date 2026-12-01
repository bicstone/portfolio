import { describe, expect, it } from "vitest";

import { formatMonthDay, groupByYear } from "./date";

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
