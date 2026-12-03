import type { CollectionEntry } from "astro:content";

import { byDateDesc, formatMonthDay, groupByYear } from "./date";
import { joinMeta } from "./meta";

export type Talk = CollectionEntry<"talks">["data"];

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

export const countPastTalks = (
  talks: Array<{ data: Pick<Talk, "date"> }>,
  now: Date,
): number =>
  talks.filter(({ data: { date } }) => !isUpcoming(date, now)).length;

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

export const toTalkRow = (
  talk: Pick<Talk, "title" | "date" | "event">,
  upcoming: boolean,
): TalkRow => {
  const { heading, eventName } = getTalkTitles(talk);
  return {
    heading,
    meta: joinMeta(formatMonthDay(talk.date), eventName),
    label: upcoming ? UPCOMING_LABEL : undefined,
  };
};
