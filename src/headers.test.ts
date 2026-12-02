import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

import { createHeaderRules, SPECULATION_RULES_PATH } from "./headers";

describe(createHeaderRules, () => {
  it("allows only the given style hashes in the CSP", () => {
    expect.hasAssertions();

    const [rule] = createHeaderRules(["'sha256-a'", "'sha256-b'"]);

    expect(rule?.headers["Content-Security-Policy"]).toContain(
      "; style-src 'sha256-a' 'sha256-b'; ",
    );
  });

  it("points Speculation-Rules to the rule set served as speculationrules+json", async () => {
    expect.hasAssertions();

    const rules = createHeaderRules([]);
    const [globalRule] = rules;
    const ruleSetRule = rules.find(
      ({ pattern }) => pattern === SPECULATION_RULES_PATH,
    );
    const ruleSet: unknown = JSON.parse(
      await readFile(
        new URL(`../public${SPECULATION_RULES_PATH}`, import.meta.url),
        "utf8",
      ),
    );

    expect(globalRule?.headers["Speculation-Rules"]).toBe(
      `"${SPECULATION_RULES_PATH}"`,
    );
    expect(ruleSetRule?.headers["Content-Type"]).toBe(
      "application/speculationrules+json",
    );
    expect(ruleSet).toHaveProperty("prerender");
  });
});
