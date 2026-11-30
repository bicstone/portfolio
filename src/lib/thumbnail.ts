export interface ThumbnailSize {
  widths: number[];
  sizes: string;
}

const ROW_WIDTH = 112;
const LIST_WIDTH = 120;
const CARD_WIDTH = 352;
const DOUBLE = 2;

export const ROW_THUMBNAIL: ThumbnailSize = {
  widths: [ROW_WIDTH, ROW_WIDTH * DOUBLE],
  sizes: `${ROW_WIDTH}px`,
};

export const LIST_THUMBNAIL: ThumbnailSize = {
  widths: [LIST_WIDTH, LIST_WIDTH * DOUBLE],
  sizes: `${LIST_WIDTH}px`,
};

export const FEATURED_THUMBNAIL: ThumbnailSize = {
  widths: [ROW_WIDTH, ROW_WIDTH * DOUBLE, CARD_WIDTH, CARD_WIDTH * DOUBLE],
  sizes: `(min-width: 64rem) ${CARD_WIDTH}px, ${ROW_WIDTH}px`,
};
