import { describe, expect, it } from "vitest";

import { createHeaderRules } from "./headers";

describe(createHeaderRules, () => {
  it("allows only the given style hashes in the CSP", () => {
    expect.hasAssertions();

    const [rule] = createHeaderRules(["'sha256-a'", "'sha256-b'"]);

    expect(rule?.headers["Content-Security-Policy"]).toContain(
      "; style-src 'sha256-a' 'sha256-b'; ",
    );
  });
});
