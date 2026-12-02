import { getCollection } from "astro:content";

import { type Output, toOutputs } from "./outputs";

const toData = <T>({ data }: { data: T }): T => data;

export const getOutputs = async (): Promise<Output[]> => {
  const [talks, outputs, zenn, qiita, note] = await Promise.all([
    getCollection("talks"),
    getCollection("outputs"),
    getCollection("zenn"),
    getCollection("qiita"),
    getCollection("note"),
  ]);

  return toOutputs({
    talks: talks.map(toData),
    outputs: outputs.map(toData),
    zenn: zenn.map(toData),
    qiita: qiita.map(toData),
    note: note.map(toData),
  });
};
