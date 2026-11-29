import { getCollection } from "astro:content";

export interface Output {
  title: string;
  url: string;
  date: Date;
  meta: string;
}

export const getOutputs = async (): Promise<Output[]> => {
  const [talks, outputs, zenn, qiita, note] = await Promise.all([
    getCollection("talks"),
    getCollection("outputs"),
    getCollection("zenn"),
    getCollection("qiita"),
    getCollection("note"),
  ]);

  return [
    ...talks.map(({ data: { title, date, role, event } }) => {
      const roleName = role === "organizer" ? "運営" : "登壇";
      return {
        title: title ?? event.name,
        url: event.url,
        date,
        meta: title === undefined ? roleName : `${roleName} ・ ${event.name}`,
      };
    }),
    ...outputs.map(({ data: { title, date, site, url } }) => ({
      title,
      url,
      date,
      meta: site,
    })),
    ...zenn.map(({ data: { title, date, url } }) => ({
      title,
      url,
      date,
      meta: "Zenn",
    })),
    ...qiita.map(({ data: { title, date, url } }) => ({
      title,
      url,
      date,
      meta: "Qiita",
    })),
    ...note.map(({ data: { title, date, url } }) => ({
      title,
      url,
      date,
      meta: "note",
    })),
  ].toSorted((a, b) => b.date.getTime() - a.date.getTime());
};
