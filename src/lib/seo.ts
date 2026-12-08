import type { Metadata } from "next";
import { site } from "./site";

/** Share image (og:image). A path is taken as a 1200×630 card; pass the real size for anything else. */
type ShareImage = string | { url: string; width: number; height: number };

/** Site-wide share card, used when a page has no image of its own. */
export const DEFAULT_SHARE_IMAGE = "/images/og/default.jpg";

type PageMeta = {
  title: string;
  description: string;
  path: string;
  image?: ShareImage;
  type?: "website" | "article";
  publishedTime?: string;
  noIndex?: boolean;
  /** Use `title` as the whole <title>, without the " | The Active Solutions" suffix. */
  fullTitle?: boolean;
};

/** Builds consistent per-page metadata: canonical URL, Open Graph and Twitter cards. */
export function pageMetadata({ title, description, path, image, type = "website", publishedTime, noIndex, fullTitle }: PageMeta): Metadata {
  const url = `${site.url}${path}`;
  const share = typeof image === "object" ? image : { url: image ?? DEFAULT_SHARE_IMAGE, width: 1200, height: 630 };
  const images = [{ ...share, alt: title }];
  return {
    title: fullTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: site.name,
      locale: site.locale,
      images,
      ...(publishedTime && { publishedTime }),
    },
    twitter: { card: "summary_large_image", title, description, images: [share.url] },
    ...(noIndex && { robots: { index: false, follow: true } }),
  };
}

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${site.url}/#organization`,
  name: site.name,
  url: site.url,
  logo: `${site.url}/images/brand/logo-mark.png`,
  image: `${site.url}/images/brand/logo-3d.png`,
  description: site.description,
  telephone: site.phone.tel,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  // Official social profiles: lets Google tie the website and these profiles to one business.
  sameAs: site.socials.map((s) => s.url),
  areaServed: ["US", "GB", "AE", "SA", "PK"],
  knowsAbout: ["Shopify development", "Shopify Plus", "Conversion rate optimization", "Ecommerce marketing", "Klaviyo", "Paid media"],
};

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${site.url}${item.path}`,
    })),
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function serviceJsonLd({ name, description, path }: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${site.url}${path}`,
    provider: { "@id": `${site.url}/#organization` },
    areaServed: "Worldwide",
  };
}
