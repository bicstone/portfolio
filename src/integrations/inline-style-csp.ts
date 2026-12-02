import type { AstroIntegration } from "astro";
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// public/_headers の style-src に置く目印。ビルド後にインライン <style> のハッシュへ置き換える
export const STYLE_HASHES_PLACEHOLDER = "{{INLINE_STYLE_HASHES}}";

// Cloudflare の _headers は 1 行 2,000 文字まで
// https://developers.cloudflare.com/workers/platform/limits/#static-assets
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

export const injectStyleHashes = (
  headers: string,
  hashes: readonly string[],
): string => {
  const [firstHash] = hashes;
  if (firstHash === undefined) {
    throw new Error("No inline style hashes to inject into _headers");
  }

  if (!headers.includes(STYLE_HASHES_PLACEHOLDER)) {
    throw new Error(`_headers must contain ${STYLE_HASHES_PLACEHOLDER}`);
  }
  if (
    headers.indexOf(STYLE_HASHES_PLACEHOLDER) !==
    headers.lastIndexOf(STYLE_HASHES_PLACEHOLDER)
  ) {
    throw new Error(
      `_headers must contain ${STYLE_HASHES_PLACEHOLDER} only once`,
    );
  }

  const source = hashes.join(" ");
  const result = headers.replace(STYLE_HASHES_PLACEHOLDER, () => source);
  const tooLongLine = result
    .split("\n")
    .find((line) => line.length > MAX_HEADERS_LINE_LENGTH);
  if (tooLongLine !== undefined) {
    throw new Error(
      `A line in _headers exceeds ${String(MAX_HEADERS_LINE_LENGTH)} characters (${String(tooLongLine.length)})`,
    );
  }
  return result;
};

/**
 * インラインにした <style> の SHA-256 ハッシュを、ビルド後の _headers の CSP に書き込む。
 * 公式 Cloudflare アダプターは adapterFeatures.staticHeaders に対応しておらず、
 * Astro の security.csp では <meta> にしか出せないため、自前で生成する。
 */
export const inlineStyleCsp = (): AstroIntegration => ({
  name: "inline-style-csp",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      const outDir = fileURLToPath(dir);
      const htmlFiles = (await readdir(outDir, { recursive: true })).filter(
        (file) => file.endsWith(".html"),
      );
      const pages = await Promise.all(
        htmlFiles.map(async (file) => ({
          file,
          html: await readFile(join(outDir, file), "utf8"),
        })),
      );

      const hashes = new Set<string>();
      for (const { file, html } of pages) {
        // style-src から 'self' を外すため、外部 CSS が残っていたらビルドを止める
        if (hasExternalStylesheet(html)) {
          throw new Error(
            `${file} links an external stylesheet, which the CSP does not allow. Keep build.inlineStylesheets set to "always".`,
          );
        }
        for (const style of extractInlineStyles(html)) {
          hashes.add(toCspHash(style));
        }
      }

      const headersPath = join(outDir, "_headers");
      const headers = await readFile(headersPath, "utf8");
      await writeFile(
        headersPath,
        injectStyleHashes(headers, [...hashes].sort()),
      );
      logger.info(
        `Added ${String(hashes.size)} inline style hashes to style-src in _headers`,
      );
    },
  },
});
