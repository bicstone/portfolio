import { parse } from "yaml";

export const parseWithUrlId =
  (getUrl: (entry: Record<string, unknown>) => unknown) =>
  (text: string): Array<Record<string, unknown>> => {
    const entries: unknown = parse(text, { customTags: ["timestamp"] });
    if (!Array.isArray(entries)) {
      throw new TypeError("The top level of the YAML file must be an array");
    }
    const ids = new Set<unknown>();
    return entries.map((entry: Record<string, unknown>) => {
      const id = getUrl(entry);
      if (ids.has(id)) {
        throw new Error(`Duplicate URL: ${String(id)}`);
      }
      ids.add(id);
      return { ...entry, id };
    });
  };

export const getEventUrl = (entry: Record<string, unknown>): unknown => {
  const { event } = entry;
  return typeof event === "object" && event !== null && "url" in event
    ? event.url
    : undefined;
};
