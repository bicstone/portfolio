// Cloudflare Workers の静的アセットに付けるヘッダー
// ビルド後に cloudflareHeaders integration が dist/_headers として書き出す
// https://developers.cloudflare.com/workers/static-assets/headers/

import { STATIC_ORIGIN } from "./lib/site";

export interface HeaderRule {
  readonly pattern: string;
  readonly detach?: readonly string[];
  readonly headers: Readonly<Record<string, string>>;
}

// 遷移先を先読みする Speculation Rules を、public/ に置いた JSON からヘッダーで読み込ませる
// Chromium はヘッダーで読み込むルールに CSP をかけないので、CSP を変えずに済む
// https://developer.mozilla.org/docs/Web/HTTP/Headers/Speculation-Rules
export const SPECULATION_RULES_PATH = "/speculation-rules.json";

const DISABLED_PERMISSIONS = [
  "accelerometer",
  "aria-notify",
  "autoplay",
  "browsing-topics",
  "camera",
  "captured-surface-control",
  "ch-device-memory",
  "ch-downlink",
  "ch-dpr",
  "ch-ect",
  "ch-prefers-color-scheme",
  "ch-prefers-reduced-motion",
  "ch-prefers-reduced-transparency",
  "ch-rtt",
  "ch-save-data",
  "ch-ua",
  "ch-ua-arch",
  "ch-ua-bitness",
  "ch-ua-form-factors",
  "ch-ua-full-version",
  "ch-ua-full-version-list",
  "ch-ua-high-entropy-values",
  "ch-ua-mobile",
  "ch-ua-model",
  "ch-ua-platform",
  "ch-ua-platform-version",
  "ch-ua-wow64",
  "ch-viewport-height",
  "ch-viewport-width",
  "ch-width",
  "clipboard-read",
  "clipboard-write",
  "compute-pressure",
  "cross-origin-isolated",
  "deferred-fetch",
  "deferred-fetch-minimal",
  "digital-credentials-create",
  "digital-credentials-get",
  "display-capture",
  "encrypted-media",
  "focus-without-user-activation",
  "fullscreen",
  "gamepad",
  "geolocation",
  "gyroscope",
  "hid",
  "identity-credentials-get",
  "idle-detection",
  "interest-cohort",
  "keyboard-map",
  "language-detector",
  "language-model",
  "local-fonts",
  "local-network",
  "local-network-access",
  "loopback-network",
  "magnetometer",
  "media-playback-while-not-visible",
  "microphone",
  "midi",
  "on-device-speech-recognition",
  "otp-credentials",
  "payment",
  "picture-in-picture",
  "private-state-token-issuance",
  "private-state-token-redemption",
  "publickey-credentials-create",
  "publickey-credentials-get",
  "screen-wake-lock",
  "serial",
  "speaker-selection",
  "storage-access",
  "summarizer",
  "sync-xhr",
  "translator",
  "unload",
  "usb",
  "web-app-installation",
  "window-management",
  "xr-spatial-tracking",
] as const;

export const createHeaderRules = (
  styleHashes: readonly string[],
): HeaderRule[] => [
  {
    pattern: "/*",
    headers: {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Content-Security-Policy": [
        "default-src 'none'",
        "connect-src 'self'",
        `img-src 'self' ${STATIC_ORIGIN}`,
        `style-src ${styleHashes.join(" ")}`,
        "base-uri 'none'",
        "form-action 'none'",
        "frame-ancestors 'none'",
        "upgrade-insecure-requests",
      ].join("; "),
      "Cross-Origin-Embedder-Policy": "require-corp",
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Permissions-Policy": DISABLED_PERMISSIONS.map(
        (feature) => `${feature}=()`,
      ).join(", "),
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Speculation-Rules": `"${SPECULATION_RULES_PATH}"`,
      "Strict-Transport-Security":
        "max-age=63072000; includeSubDomains; preload",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "X-Hello-Human": "Hey there! I'm Oishi Takanori.",
    },
  },
  {
    pattern: "/_astro/*",
    detach: ["Cache-Control"],
    headers: {
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  },
  {
    // 拡張子からは application/json になるが、ブラウザはこの MIME タイプのときだけルールとして読む
    pattern: SPECULATION_RULES_PATH,
    headers: {
      "Content-Type": "application/speculationrules+json",
    },
  },
];
