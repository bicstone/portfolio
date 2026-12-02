import { describe, expect, it } from "vitest";

import { joinMeta } from "./meta";

describe(joinMeta, () => {
  it("joins the parts with the separator", () => {
    expect.hasAssertions();
    expect(joinMeta("01.01", "Event")).toBe("01.01 ・ Event");
  });

  it("skips the missing parts", () => {
    expect.hasAssertions();
    expect(joinMeta("01.01", undefined)).toBe("01.01");
    expect(joinMeta(undefined, "Event", undefined)).toBe("Event");
  });
});
