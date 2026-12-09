// @ts-check
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { relative } from "node:path";

const require = createRequire(import.meta.url);
const { getCssModuleLocalIdent } = require("next/dist/build/webpack/config/blocks/css/loaders/getCssModuleLocalIdent");

/**
 * Production CSS-module class names: a 6-character hash of file + class ("x3fA9_k") instead of
 * Next's "LogoMarquee_logo__6hvaK". Class names appear thousands of times in each page's HTML
 * and page data, so this trims every page. Same input always gives the same name, so server
 * and browser builds agree. Development keeps the readable names.
 */
function shortLocalIdent(context, _template, exportName) {
  const file = relative(context.rootContext, context.resourcePath).replace(/\\+/g, "/");
  return "x" + createHash("sha1").update(`${file}#${exportName}`).digest("base64url").slice(0, 6);
}

/** Swaps Next's CSS-module naming function for shortLocalIdent wherever it is used. */
function shortenCssModuleNames(rules) {
  for (const rule of rules ?? []) {
    if (!rule || typeof rule !== "object") continue;
    for (const use of [].concat(rule.use ?? [])) {
      const modules = use && typeof use === "object" ? use.options?.modules : undefined;
      if (modules && modules.getLocalIdent === getCssModuleLocalIdent) modules.getLocalIdent = shortLocalIdent;
    }
    shortenCssModuleNames(rule.oneOf);
    shortenCssModuleNames(rule.rules);
  }
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const wordpressHost = new URL(process.env.WORDPRESS_API_URL || "https://blogs.theactivesolutions.com/wp-json/wp/v2").hostname;

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  experimental: {
    // Off: inlining put every page's CSS in the HTML twice (in <style> and in the page data),
    // making pages 375-550 KB. As cached stylesheet files, pages are 3-5x lighter with the
    // same Lighthouse scores, and repeat visits reuse the CSS.
    inlineCss: false,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Fewer candidate widths (default is 16) keeps every srcset, and so the HTML, much shorter.
    // 128-384 cover logos/thumbnails; 640-2560 cover phones to 1280px-wide retina screens.
    deviceSizes: [640, 828, 1080, 1200, 1920, 2560],
    imageSizes: [128, 256, 384],
    qualities: [75, 85],
    // Featured images of WordPress posts (see src/lib/wordpress).
    // Featured images and author pictures (WordPress uploads or Gravatar).
    remotePatterns: [
      { protocol: "https", hostname: wordpressHost, pathname: "/wp-content/uploads/**" },
      { protocol: "https", hostname: "secure.gravatar.com", pathname: "/avatar/**" },
    ],
  },
  // One address for the site: www.theactivesolutions.com permanently redirects to the bare domain
  // (same path and query), so search engines and visitors only ever see one copy.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.theactivesolutions.com" }],
        destination: "https://theactivesolutions.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
  // `npm run dev` uses Turbopack; this empty entry lets it start alongside the webpack hook below
  // (production builds run `next build --webpack`).
  turbopack: {},
  webpack(config, { isServer, dev }) {
    if (!dev) shortenCssModuleNames(config.module.rules);
    if (isServer && !dev) {
      // Avoid export resolution failures for next/og with Hostinger's SWC WASM fallback.
      config.optimization.concatenateModules = false;
    }
    return config;
  },
};

export default nextConfig;
