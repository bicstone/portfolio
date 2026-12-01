export const pickByUrls = <T extends { url: string }>(
  urls: string[],
  items: T[],
): T[] =>
  urls.map((url) => {
    const item = items.find((candidate) => candidate.url === url);
    if (item === undefined) {
      throw new Error(`Featured article not found: ${url}`);
    }
    return item;
  });
