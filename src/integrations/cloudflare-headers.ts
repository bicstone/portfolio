import type { AstroIntegration } from "astro";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { createHeaderRules, type HeaderRule } from "../headers";

// Cloudflare の _headers はルール 100 個、1 行 2,000 文字まで
// https://developers.cloudflare.com/workers/platform/limits/#static-assets
const MAX_HEADER_RULES = 100;
const MAX_HEADERS_LINE_LENGTH = 2000;

const STYLE_ELEMENT_PATTERN = /<style\b[^>]*>(?<content>[\s\S]*?)<\/style>/giv;
const STYLESHEET_LINK_PATTERN = /<link\b[^>]*\brel=["']?stylesheet\b/iv;

export const extractInlineStyles = (html: string): string[] =>
  Array.from(
    html.matchAll(STYLE_ELEMENT_PATTERN),
    (match) => match.groups?.["content"] ?? "",
  );

export const hasExternalStylesheet = (html: string): boolean =>
  STYLESHEET_LINK_PATTERN.test(html);

export const toCspHash = (content: string): string =>
  `'sha256-${createHash("sha256").update(content, "utf8").digest("base64")}'`;

export const collectStyleHashes = (
  pages: ReadonlyArray<{ file: string; html: string }>,
): string[] => {
  const hashes = new Set<string>();
  for (const { file, html } of pages) {
    if (hasExternalStylesheet(html)) {
      throw new Error(
        `${file} links an external stylesheet, which the CSP does not allow. Keep build.inlineStylesheets set to "always".`,
      );
    }
    for (const style of extractInlineStyles(html)) {
      hashes.add(toCspHash(style));
    }
  }
  const [firstHash] = hashes;
  if (firstHash === undefined) {
    throw new Error("No inline style found in the built HTML");
  }
  // ビルドごとに _headers の差分が出ないよう、並びを固定する
  return [...hashes].sort();
};

export const formatHeaderRules = (rules: readonly HeaderRule[]): string => {
  if (rules.length > MAX_HEADER_RULES) {
    throw new Error(
      `_headers allows up to ${String(MAX_HEADER_RULES)} rules, but got ${String(rules.length)}`,
    );
  }

  const content = rules
    .map(({ pattern, detach = [], headers }) =>
      [
        pattern,
        ...detach.map((name) => `  ! ${name}`),
        ...Object.entries(headers).map(
          ([name, value]) => `  ${name}: ${value}`,
        ),
      ].join("\n"),
    )
    .join("\n\n");

  const tooLongLine = content
    .split("\n")
    .find((line) => line.length > MAX_HEADERS_LINE_LENGTH);
  if (tooLongLine !== undefined) {
    throw new Error(
      `A line in _headers exceeds ${String(MAX_HEADERS_LINE_LENGTH)} characters (${String(tooLongLine.length)})`,
    );
  }
  return `${content}\n`;
};

/**
 * src/headers.ts のルールから dist/_headers を生成する。
 * CSS はインラインにしているので、各 <style> の SHA-256 ハッシュを CSP の style-src に入れる。
 * 公式 Cloudflare アダプターは adapterFeatures.staticHeaders に対応しておらず、
 * Astro の security.csp では <meta> にしか出せないため、自前で生成する。
 */
export const cloudflareHeaders = (): AstroIntegration => ({
  name: "cloudflare-headers",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      const outDir = fileURLToPath(dir);
      const headersPath = join(outDir, "_headers");
      if (existsSync(headersPath)) {
        throw new Error(
          "dist/_headers already exists. Define headers in src/headers.ts instead of public/_headers.",
        );
      }

      const htmlFiles = (await readdir(outDir, { recursive: true })).filter(
        (file) => file.endsWith(".html"),
      );
      const pages = await Promise.all(
        htmlFiles.map(async (file) => ({
          file,
          html: await readFile(join(outDir, file), "utf8"),
        })),
      );

      const hashes = collectStyleHashes(pages);

      await writeFile(
        headersPath,
        formatHeaderRules(createHeaderRules(hashes)),
      );
      logger.info(
        `Generated _headers with ${String(hashes.length)} inline style hashes`,
      );
    },
  },
});
