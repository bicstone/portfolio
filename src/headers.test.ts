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

  it("requires Trusted Types for DOM XSS sinks and allows no policy in the CSP", () => {
    expect.hasAssertions();

    const [rule] = createHeaderRules(["'sha256-a'"]);

    expect(rule?.headers["Content-Security-Policy"]).toContain(
      "; require-trusted-types-for 'script'; trusted-types 'none'; ",
    );
  });
});
