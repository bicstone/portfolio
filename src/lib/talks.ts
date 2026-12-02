import type { CollectionEntry } from "astro:content";

import { byDateDesc, formatMonthDay, groupByYear } from "./date";
import { joinMeta } from "./meta";

export type Talk = CollectionEntry<"talks">["data"];

export const ROLE_LABELS = {
  speaker: "登壇",
  organizer: "運営",
} as const satisfies Record<Talk["role"], string>;

const UPCOMING_LABEL = "次回";

interface TalkTitles {
  heading: string;
  // 見出しにイベント名を使ったときは、同じ名前を重ねて出さない
  eventName: string | undefined;
}

export const getTalkTitles = ({
  title,
  event,
}: Pick<Talk, "title" | "event">): TalkTitles =>
  title === undefined
    ? { heading: event.name, eventName: undefined }
    : { heading: title, eventName: event.name };

export const isUpcoming = (date: Date, now: Date): boolean => date > now;

export const countSpeakerTalks = (
  talks: Array<{ data: Pick<Talk, "role" | "date"> }>,
  now: Date,
): number =>
  talks.filter(
    ({ data: { role, date } }) => role === "speaker" && !isUpcoming(date, now),
  ).length;

export const sortTalks = <T extends { data: Pick<Talk, "date"> }>(
  talks: T[],
): T[] => talks.toSorted((a, b) => byDateDesc(a.data, b.data));

export const pickFeaturedTalks = <
  T extends { data: Pick<Talk, "featured" | "date"> },
>(
  talks: T[],
): T[] => sortTalks(talks.filter(({ data }) => data.featured));

export const groupTalksByYear = <T extends { data: Pick<Talk, "date"> }>(
  talks: T[],
): Array<{ year: string; items: T[] }> =>
  groupByYear(sortTalks(talks), ({ data }) => data.date);

interface TalkRow {
  heading: string;
  meta: string;
  label: string | undefined;
}

const getTalkLabel = (
  role: Talk["role"],
  upcoming: boolean,
): string | undefined => {
  if (upcoming) {
    return UPCOMING_LABEL;
  }
  return role === "organizer" ? ROLE_LABELS.organizer : undefined;
};

export const toTalkRow = (
  talk: Pick<Talk, "title" | "date" | "role" | "event">,
  upcoming: boolean,
): TalkRow => {
  const { heading, eventName } = getTalkTitles(talk);
  return {
    heading,
    meta: joinMeta(formatMonthDay(talk.date), eventName),
    label: getTalkLabel(talk.role, upcoming),
  };
};
