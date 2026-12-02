import { CARD_WIDTH, HIGH_DENSITY, MEDIA_LG, MEDIA_MD } from "./layout";

export interface ThumbnailSize {
  widths: number[];
  sizes: string;
}

const ROW_WIDTH = 112;

export const LIST_THUMBNAIL: ThumbnailSize = {
  widths: [ROW_WIDTH, ROW_WIDTH * HIGH_DENSITY],
  sizes: `${ROW_WIDTH}px`,
};

export const FEATURED_THUMBNAIL: ThumbnailSize = {
  widths: [
    ROW_WIDTH,
    ROW_WIDTH * HIGH_DENSITY,
    CARD_WIDTH,
    CARD_WIDTH * HIGH_DENSITY,
  ],
  sizes: `${MEDIA_LG} ${CARD_WIDTH}px, ${MEDIA_MD} 50vw, ${ROW_WIDTH}px`,
};

const ASPECT_WIDTH = 16;
const ASPECT_HEIGHT = 9;

export const getThumbnailDimensions = (
  widths: number[],
): { width: number; height: number } => {
  const width = Math.max(...widths);
  return { width, height: Math.round((width * ASPECT_HEIGHT) / ASPECT_WIDTH) };
};
