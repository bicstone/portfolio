export interface ThumbnailSize {
  widths: number[];
  sizes: string;
}

const ROW_WIDTH = 112;
const CARD_WIDTH = 302;
const DOUBLE = 2;

export const LIST_THUMBNAIL: ThumbnailSize = {
  widths: [ROW_WIDTH, ROW_WIDTH * DOUBLE],
  sizes: `${ROW_WIDTH}px`,
};

export const FEATURED_THUMBNAIL: ThumbnailSize = {
  widths: [ROW_WIDTH, ROW_WIDTH * DOUBLE, CARD_WIDTH, CARD_WIDTH * DOUBLE],
  sizes: `(width >= 57.5rem) ${CARD_WIDTH}px, (width >= 40rem) 50vw, ${ROW_WIDTH}px`,
};
