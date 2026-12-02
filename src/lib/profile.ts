import { CARD_WIDTH, HIGH_DENSITY, MEDIA_LG, MEDIA_MD } from "./layout";
import { STATIC_ORIGIN } from "./site";
import type { ThumbnailSize } from "./thumbnail";

export const PROFILE_IMAGES = {
  avatar: `${STATIC_ORIGIN}/profile/avatar.svg`,
  avatarSmile: `${STATIC_ORIGIN}/profile/avatar-smile.svg`,
  photo: `${STATIC_ORIGIN}/profile/tskaigi-mashup-4.jpg`,
} as const;

export const AVATAR_WIDTH = 128;
export const HEADER_AVATAR_WIDTH = 40;
const PHOTO_SOURCE_WIDTH = 880;
const PHOTO_SOURCE_HEIGHT = 1100;

export const PHOTO_SIZE: ThumbnailSize & { width: number; height: number } = {
  width: PHOTO_SOURCE_WIDTH,
  height: PHOTO_SOURCE_HEIGHT,
  widths: [CARD_WIDTH, CARD_WIDTH * HIGH_DENSITY, PHOTO_SOURCE_WIDTH],
  sizes: `${MEDIA_LG} ${CARD_WIDTH}px, ${MEDIA_MD} 45vw, 44vw`,
};
