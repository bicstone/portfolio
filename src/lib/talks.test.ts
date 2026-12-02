import { describe, expect, it } from "vitest";

import {
  countSpeakerTalks,
  getTalkTitles,
  groupTalksByYear,
  isUpcoming,
  pickFeaturedTalks,
  type Talk,
  toTalkRow,
} from "./talks";

const NOW = new Date("2026-06-01T00:00:00Z");

const createTalk = (overrides: Partial<Talk> = {}): Talk => ({
  date: new Date("2026-01-01T00:00:00Z"),
  role: "speaker",
  event: { name: "Event", url: "https://example.com/event" },
  featured: false,
  ...overrides,
});

const entry = (overrides: Partial<Talk> = {}): { data: Talk } => ({
  data: createTalk(overrides),
});

describe(getTalkTitles, () => {
  it("uses the title as the heading and keeps the event name", () => {
    expect.hasAssertions();
    expect(getTalkTitles(createTalk({ title: "Talk" }))).toStrictEqual({
      heading: "Talk",
      eventName: "Event",
    });
  });

  it("uses the event name as the heading when there is no title", () => {
    expect.hasAssertions();
    expect(getTalkTitles(createTalk())).toStrictEqual({
      heading: "Event",
      eventName: undefined,
    });
  });
});

describe(isUpcoming, () => {
  it("treats only a date after now as upcoming", () => {
    expect.hasAssertions();
    expect(isUpcoming(new Date("2026-06-01T00:00:01Z"), NOW)).toBe(true);
    expect(isUpcoming(NOW, NOW)).toBe(false);
    expect(isUpcoming(new Date("2026-05-31T23:59:59Z"), NOW)).toBe(false);
  });
});

describe(countSpeakerTalks, () => {
  it("counts the past talks as a speaker", () => {
    expect.hasAssertions();

    const pastTalks = [
      entry({ date: new Date("2026-05-01T00:00:00Z") }),
      entry({ date: NOW }),
    ];
    const talks = [
      ...pastTalks,
      entry({ date: new Date("2026-07-01T00:00:00Z") }),
      entry({ date: new Date("2026-05-01T00:00:00Z"), role: "organizer" }),
    ];

    expect(countSpeakerTalks(talks, NOW)).toBe(pastTalks.length);
  });
});

describe(pickFeaturedTalks, () => {
  it("returns the featured talks from newest to oldest", () => {
    expect.hasAssertions();

    const oldest = entry({
      date: new Date("2024-01-01T00:00:00Z"),
      featured: true,
    });
    const newest = entry({
      date: new Date("2026-01-01T00:00:00Z"),
      featured: true,
    });
    const notFeatured = entry({ date: new Date("2025-01-01T00:00:00Z") });

    expect(pickFeaturedTalks([oldest, notFeatured, newest])).toStrictEqual([
      newest,
      oldest,
    ]);
  });
});

describe(groupTalksByYear, () => {
  it("sorts the talks from newest to oldest and groups them by year in Japan time", () => {
    expect.hasAssertions();

    const lastYear = entry({ date: new Date("2025-06-01T00:00:00Z") });
    const newYearInJapan = entry({ date: new Date("2025-12-31T15:00:00Z") });
    const thisYear = entry({ date: new Date("2026-03-01T00:00:00Z") });

    expect(
      groupTalksByYear([lastYear, newYearInJapan, thisYear]),
    ).toStrictEqual([
      { year: "2026", items: [thisYear, newYearInJapan] },
      { year: "2025", items: [lastYear] },
    ]);
  });
});

describe(toTalkRow, () => {
  it("shows the date and the event name when the talk has a title", () => {
    expect.hasAssertions();
    expect(toTalkRow(createTalk({ title: "Talk" }), false)).toStrictEqual({
      heading: "Talk",
      meta: "01.01 ・ Event",
      label: undefined,
    });
  });

  it("shows only the date when the event name is the heading", () => {
    expect.hasAssertions();
    expect(toTalkRow(createTalk(), false)).toStrictEqual({
      heading: "Event",
      meta: "01.01",
      label: undefined,
    });
  });

  it("labels a talk as an organizer", () => {
    expect.hasAssertions();
    expect(toTalkRow(createTalk({ role: "organizer" }), false).label).toBe(
      "運営",
    );
  });

  it("labels an upcoming talk as the next one, even as an organizer", () => {
    expect.hasAssertions();
    expect(toTalkRow(createTalk(), true).label).toBe("次回");
    expect(toTalkRow(createTalk({ role: "organizer" }), true).label).toBe(
      "次回",
    );
  });
});
