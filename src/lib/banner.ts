import { STATIC_ORIGIN } from "./site";

export const HAPPY_BUSY_BANNER = `${STATIC_ORIGIN}/banners/happy-busy.png`;

const BANNER_WIDTH = 200;
const BANNER_HEIGHT = 40;

export const BANNER_SIZE = {
  width: BANNER_WIDTH,
  height: BANNER_HEIGHT,
} as const;
