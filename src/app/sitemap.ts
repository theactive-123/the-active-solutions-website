import type { MetadataRoute } from "next";
import { insightPath } from "@/content/insights";
import { cityPath, countries, countryPath } from "@/content/locations";
import { caseStudyPath, projects } from "@/content/work";
import { services, site } from "@/lib/site";
import { absoluteImage, getInsights } from "@/lib/wordpress";
import lastmod from "@/content/lastmod.json";

/** Date each page's content last changed (from git history, see scripts/lastmod.mjs). */
const LASTMOD: Record<string, string> = lastmod;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const insights = await getInsights();
  const pages: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    ...services.map((s) => ({ path: s.href, priority: 0.9, changeFrequency: "monthly" as const })),
    { path: "/work", priority: 0.8, changeFrequency: "monthly" },
    { path: "/case-studies", priority: 0.8, changeFrequency: "monthly" },
    ...projects.map((p) => ({ path: caseStudyPath(p.slug), priority: 0.7, changeFrequency: "yearly" as const })),
    { path: "/locations", priority: 0.7, changeFrequency: "monthly" },
    ...countries.map((c) => ({ path: countryPath(c.slug), priority: 0.7, changeFrequency: "monthly" as const })),
    ...countries.flatMap((c) => c.cities.map((city) => ({ path: cityPath(c.slug, city.slug), priority: 0.6, changeFrequency: "monthly" as const }))),
    { path: "/partners", priority: 0.8, changeFrequency: "monthly" },
    { path: "/about", priority: 0.7, changeFrequency: "monthly" },
    { path: "/insights", priority: 0.8, changeFrequency: "weekly" },
    { path: "/contact", priority: 0.8, changeFrequency: "yearly" },
    { path: "/contact/schedule", priority: 0.7, changeFrequency: "yearly" },
    { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  ];

  return [
    ...pages.map((p) => ({
      url: `${site.url}${p.path}`,
      ...(LASTMOD[p.path] && { lastModified: LASTMOD[p.path] }),
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })),
    ...insights.map((a) => ({
      url: `${site.url}${insightPath(a.slug)}`,
      lastModified: a.modified,
      changeFrequency: "yearly" as const,
      priority: 0.6,
      images: [absoluteImage(a.cover.src)],
    })),
  ];
}
