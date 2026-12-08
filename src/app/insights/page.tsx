import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { FeaturedInsight } from "@/components/insights/FeaturedInsight";
import { InsightsBrowser } from "@/components/insights/InsightsBrowser";
import { Newsletter } from "@/components/insights/Newsletter";
import { SectionLabel } from "@/components/insights/SectionLabel";
import { InsightsHero } from "@/components/insights/InsightsHero";
import heroStyles from "@/components/insights/InsightsHero.module.css";
import { Button } from "@/components/ui/Button";
import { MotionEngine } from "@/components/motion/MotionEngine";
import { insightPath } from "@/content/insights";
import { absoluteImage, getInsights, insightCategories } from "@/lib/wordpress";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

/** Blog topics shown as filters even before they have posts (WordPress category names). */
const CORE_CATEGORIES = ["Shopify", "Marketing", "CRO", "Pakistan"];

export const metadata: Metadata = pageMetadata({
  title: "Shopify & Ecommerce Insights",
  description:
    "Practical articles on Shopify development, conversion rate optimization, paid media, Klaviyo email & SMS and platform migrations from The Active Solutions team.",
  path: "/insights",
});

export default async function InsightsPage() {
  const articles = await getInsights();
  const featured = articles.find((a) => a.featured) ?? articles[0];
  // The four core topics always show as filters; any other category with posts follows.
  const categories = [...new Set([...CORE_CATEGORIES, ...insightCategories(articles)])];

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${site.url}/insights#blog`,
    name: `${site.name} Insights`,
    url: `${site.url}/insights`,
    publisher: { "@id": `${site.url}/#organization` },
    blogPost: articles.map((a) => ({
      "@type": "BlogPosting",
      headline: a.title,
      url: `${site.url}${insightPath(a.slug)}`,
      datePublished: a.date,
      image: absoluteImage(a.cover.src),
      author: a.author.team ? { "@id": `${site.url}/#organization` } : { "@type": "Person", name: a.author.name },
    })),
  };

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Insights", path: "/insights" },
          ]),
          blogJsonLd,
        ]}
      />
      <InsightsHero
        title={
          <>
            <em>Shopify</em> &amp; <em>Ecommerce</em> Insights
          </>
        }
        tagline={categories.length ? categories.join(" · ").toUpperCase() : "SHOPIFY · CRO · PAID MEDIA · EMAIL & SMS · MIGRATIONS"}
        visual={{ src: "/images/insights/orb-3d.png", width: 600, height: 600 }}
      >
        <p className={`body ${heroStyles.text}`} data-reveal data-immediate data-delay="0.35">
          Practical thinking from the team building and growing Shopify stores: development, conversion optimization, paid media and
          retention.
        </p>
        <div className={heroStyles.actions} data-reveal data-immediate data-delay="0.5">
          <Button href="/insights#subscribe">Subscribe for new articles</Button>
        </div>
      </InsightsHero>

      <section className="section theme-paper" aria-labelledby="about-blog-title" style={{ paddingBottom: 0 }}>
        <div className="container">
          <SectionLabel id="about-blog-title">ABOUT THIS BLOG</SectionLabel>
          <p className="body" style={{ maxWidth: 860, fontSize: "var(--fs-lead)", lineHeight: 1.6 }} data-reveal>
            The Active Solutions blog is where our team writes down what we learn building and growing Shopify stores. You will find practical guides on Shopify and Shopify Plus development, store speed and platform migrations; conversion rate optimization, from product pages to checkout; paid media on Meta, Google and TikTok; and email and SMS retention with Klaviyo. We also cover ecommerce in Pakistan: payment gateways, courier and cash-on-delivery operations, what a store costs in PKR, and selling from Pakistan to customers in the US, UK and Gulf. Every article is written for founders and marketing teams who run a store day to day, so each one ends with steps you can act on. Subscribe below to get new articles first.
          </p>
        </div>
      </section>

      {featured ? (
        <>
          <FeaturedInsight article={featured} />
          <section className="section theme-sand" aria-labelledby="all-articles-title">
            <div className="container">
              <SectionLabel id="all-articles-title">ALL ARTICLES</SectionLabel>
              <InsightsBrowser articles={articles} categories={categories} featuredSlug={featured.slug} />
            </div>
          </section>
        </>
      ) : (
        <section className="section theme-sand" aria-labelledby="all-articles-title">
          <div className="container">
            <SectionLabel id="all-articles-title">ALL ARTICLES</SectionLabel>
            <p className="body">New articles are on their way. Subscribe below and we&rsquo;ll send them to you first.</p>
          </div>
        </section>
      )}

      <Newsletter />
      <MotionEngine />
    </>
  );
}
