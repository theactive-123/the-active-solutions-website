// Writes src/content/lastmod.json: for each page in the sitemap, the date its content last
// changed, taken from the git history of the files that make up that page.
//
// Runs before every build (npm "prebuild"). When git history is not available (for example a
// shallow clone on the server, where every file would look changed today), it keeps the
// committed file instead. Run `npm run lastmod` and commit the result after content changes.
//
// The file lists are content only: shared chrome (header, footer, global styles) is left out,
// so a header tweak does not mark every page as changed.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const OUT = "src/content/lastmod.json";

function git(args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
}

let usable = false;
try {
  usable = git(["rev-parse", "--is-shallow-repository"]) === "false";
} catch {
  usable = false;
}
if (!usable) {
  console.log(`[lastmod] git history not available; using the committed ${OUT}`);
  process.exit(0);
}

/** Latest commit date (YYYY-MM-DD) touching any of the paths. */
function lastChanged(paths) {
  const out = git(["log", "-1", "--format=%cs", "--", ...paths]);
  return out || null;
}

/** Slugs from a content file, e.g. country and city slugs from the locations data. */
function slugsIn(file, pattern) {
  return [...readFileSync(file, "utf8").matchAll(pattern)].map((m) => m[1]);
}

const SECTIONS = "src/components/sections";
const pages = {
  "/": ["src/app/page.tsx", "src/components/home", "src/content/work.ts", SECTIONS],
  "/services/shopify-development": ["src/app/services/shopify-development", "src/components/shopify-development", SECTIONS],
  "/services/conversion-rate-optimization": ["src/app/services/conversion-rate-optimization", "src/components/cro", SECTIONS],
  "/services/ecommerce-marketing": ["src/app/services/ecommerce-marketing", "src/components/marketing", SECTIONS],
  "/services/white-label-shopify": ["src/app/services/white-label-shopify", "src/components/white-label", SECTIONS],
  "/work": ["src/app/work", "src/components/work", "src/content/work.ts", SECTIONS],
  "/case-studies": ["src/app/case-studies/page.tsx", "src/app/case-studies/page.module.css", "src/components/case-studies", "src/content/work.ts"],
  "/locations": ["src/app/locations/page.tsx", "src/components/locations", "src/content/locations"],
  "/partners": ["src/app/partners", "src/components/partners", SECTIONS],
  "/about": ["src/app/about", "src/components/about", SECTIONS],
  "/insights": ["src/app/insights/page.tsx", "src/components/insights"],
  "/contact": ["src/app/contact/page.tsx", "src/components/contact"],
  "/contact/schedule": ["src/app/contact/schedule", "src/components/contact"],
  "/privacy": ["src/app/privacy", "src/components/legal"],
  "/terms": ["src/app/terms", "src/components/legal"],
};

for (const slug of slugsIn("src/content/work.ts", /^ {4}slug: "([^"]+)",$/gm)) {
  pages[`/case-studies/${slug}`] = [
    "src/app/case-studies/[slug]",
    "src/components/case-studies",
    "src/content/work.ts",
    `public/images/work/${slug}.jpg`,
    `public/images/work/${slug}-mobile.jpg`,
    `public/images/work/${slug}-detail-1.jpg`,
  ];
}

// Location pages: the country's own data file plus the location templates.
const index = readFileSync("src/content/locations/index.ts", "utf8");
for (const [, file] of index.matchAll(/from "\.\/([a-z-]+)";/g)) {
  if (["types", "nav"].includes(file)) continue;
  const path = `src/content/locations/${file}.ts`;
  const data = readFileSync(path, "utf8");
  const country = data.match(/^ {2}slug: "([^"]+)",$/m)?.[1];
  if (!country) continue;
  const shared = ["src/components/locations", "src/content/locations/index.ts", "src/content/locations/types.ts", path];
  pages[`/locations/${country}`] = ["src/app/locations/[country]/page.tsx", ...shared];
  for (const city of slugsIn(path, /^ {6}slug: "([^"]+)",$/gm)) {
    pages[`/locations/${country}/${city}`] = ["src/app/locations/[country]/[city]", ...shared];
  }
}

const result = {};
for (const [route, paths] of Object.entries(pages)) {
  const date = lastChanged(paths);
  if (date) result[route] = date;
}

const json = `${JSON.stringify(result, null, 2)}\n`;
let previous = "";
try {
  previous = readFileSync(OUT, "utf8");
} catch {}
if (json !== previous) writeFileSync(OUT, json);
console.log(`[lastmod] ${Object.keys(result).length} pages dated${json === previous ? " (unchanged)" : ""}`);
