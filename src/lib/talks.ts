interface DatedTalk {
  data: { date: Date };
}

const byDate = (a: DatedTalk, b: DatedTalk): number =>
  a.data.date.getTime() - b.data.date.getTime();

export const pickNextAndLatest = <T extends DatedTalk>(
  talks: T[],
  now: Date,
): { next: T | undefined; latest: T | undefined } => {
  const [next] = talks.filter((talk) => talk.data.date > now).toSorted(byDate);
  const [latest] = talks
    .filter((talk) => talk.data.date <= now)
    .toSorted((a, b) => byDate(b, a));
  return { next, latest };
};
