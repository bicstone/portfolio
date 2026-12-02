export const META_SEPARATOR = " ・ ";

export const joinMeta = (...parts: Array<string | undefined>): string =>
  parts.filter((part) => part !== undefined).join(META_SEPARATOR);
