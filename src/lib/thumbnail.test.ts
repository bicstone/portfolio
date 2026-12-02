import { describe, expect, it } from "vitest";

import { getThumbnailDimensions } from "./thumbnail";

const SMALL_WIDTH = 112;
const MEDIUM_WIDTH = 320;
const LARGE_WIDTH = 640;
// 640 × 9 / 16
const LARGE_HEIGHT = 360;
const UNEVEN_WIDTH = 302;
// 302 × 9 / 16 = 169.875
const ROUNDED_HEIGHT = 170;

describe(getThumbnailDimensions, () => {
  it("uses the largest width and keeps the 16:9 aspect ratio", () => {
    expect.hasAssertions();
    expect(
      getThumbnailDimensions([SMALL_WIDTH, LARGE_WIDTH, MEDIUM_WIDTH]),
    ).toStrictEqual({ width: LARGE_WIDTH, height: LARGE_HEIGHT });
  });

  it("rounds the height to an integer", () => {
    expect.hasAssertions();
    expect(getThumbnailDimensions([UNEVEN_WIDTH])).toStrictEqual({
      width: UNEVEN_WIDTH,
      height: ROUNDED_HEIGHT,
    });
  });
});
