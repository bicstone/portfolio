import avatar from "../assets/profile/avatar.svg";
import avatarSmile from "../assets/profile/avatar-smile.svg";

import type { ThumbnailSize } from "./thumbnail";

export const PROFILE_IMAGES = {
  avatar: avatar.src,
  avatarSmile: avatarSmile.src,
  photo: "https://static.bicstone.me/profile/tskaigi-mashup-4.jpg",
} as const;

export const PROFILE_PHOTO_CAPTION = "TSKaigi Mashup #4 にて";

export const AVATAR_WIDTH = 128;
export const HEADER_AVATAR_WIDTH = 40;
const PHOTO_CARD_WIDTH = 302;
const PHOTO_SOURCE_WIDTH = 880;
const PHOTO_SOURCE_HEIGHT = 1100;
const DOUBLE = 2;

export const PHOTO_SIZE: ThumbnailSize & { width: number; height: number } = {
  width: PHOTO_SOURCE_WIDTH,
  height: PHOTO_SOURCE_HEIGHT,
  widths: [PHOTO_CARD_WIDTH, PHOTO_CARD_WIDTH * DOUBLE, PHOTO_SOURCE_WIDTH],
  sizes: `(width >= 57.5rem) ${PHOTO_CARD_WIDTH}px, (width >= 40rem) 45vw, 44vw`,
};
