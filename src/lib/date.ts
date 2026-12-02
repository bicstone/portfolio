const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

interface DateParts {
  year: string;
  month: string;
  day: string;
}

export const toJstParts = (date: Date): DateParts => {
  const parts = Object.fromEntries(
    formatter.formatToParts(date).map(({ type, value }) => [type, value]),
  );
  const { year, month, day } = parts;
  if (year === undefined || month === undefined || day === undefined) {
    throw new Error(`Failed to format the date: ${date.toISOString()}`);
  }
  return { year, month, day };
};

export const formatMonthDay = (date: Date): string => {
  const { month, day } = toJstParts(date);
  return `${month}.${day}`;
};

/** Array.prototype.toSorted に渡して、日付の新しい順に並べる。 */
export const byDateDesc = (a: { date: Date }, b: { date: Date }): number =>
  b.date.getTime() - a.date.getTime();

export const groupByYear = <T>(
  items: T[],
  getDate: (item: T) => Date,
): Array<{ year: string; items: T[] }> => {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const { year } = toJstParts(getDate(item));
    groups.set(year, [...(groups.get(year) ?? []), item]);
  }
  return [...groups].map(([year, grouped]) => ({ year, items: grouped }));
};
