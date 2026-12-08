/**
 * Client testimonials for the homepage and service pages.
 *
 * Only entries with `approved: true` are shown. Every published quote must be approved by the
 * client (confirmed by the site owner, December 2026, for the six below); publishing words a
 * client has not approved would present them as theirs and breaks the FTC rule on fake reviews.
 *
 * To publish one:
 *  1. Send the draft to the client and get their approval (or their own words).
 *  2. Replace `quote` with the approved text and fill in `name` and `role` as they want them shown.
 *  3. Optional: `result` (one line with a real number they agree to, e.g. "Conversion rate up from
 *     1.2% to 2.1%") and `photo` (square image in /public/images/testimonials/).
 *  4. Set `approved: true`.
 */

export type TestimonialPage =
  | "home"
  | "shopify-development"
  | "conversion-rate-optimization"
  | "ecommerce-marketing"
  | "white-label-shopify";

export type Testimonial = {
  /** Case study slug in src/content/work.ts, for the "Read the case study" link. */
  project?: string;
  quote: string;
  name: string;
  /** Job title, if the client gives one (empty for team attributions). */
  role: string;
  company: string;
  /** Industry · market · platform line under the name. */
  detail?: string;
  photo?: string;
  /** One line with a real, client-approved number. */
  result?: string;
  /** Pages the quote appears on. */
  pages: TestimonialPage[];
  approved: boolean;
};

export const testimonials: Testimonial[] = [
  {
    project: "the-thermolab",
    quote:
      "The team understood the challenge of presenting technical recovery products in a way customers could easily understand. They helped us create a much clearer shopping experience, with detailed product education, stronger trust elements and an easy way for customers to speak with our experts. The entire process was well structured from start to finish.",
    name: "The ThermoLab Team",
    role: "",
    company: "The ThermoLab",
    detail: "Fitness & Recovery \u00b7 United Kingdom \u00b7 Shopify",
    pages: ["home", "white-label-shopify"],
    approved: true,
  },
  {
    project: "heybuddy",
    quote:
      "Explaining a new product like our smart pet tags isn't always easy. The team helped bring the product and its app experience together through clear messaging and an engaging storefront. We especially appreciated the mobile-first design and the way the shopping journey makes choosing the right tag simple.",
    name: "HeyBuddy Team",
    role: "",
    company: "HeyBuddy",
    detail: "Pet Care \u00b7 United States \u00b7 Shopify",
    pages: ["home", "conversion-rate-optimization"],
    approved: true,
  },
  {
    project: "peak-motion",
    quote:
      "We wanted our online store to capture the same energy as our collections. The Active Solutions helped us create a bold, editorial shopping experience that gives every product drop its own identity. The improved collection layouts and localized shopping experience made the new storefront feel much closer to our brand.",
    name: "Peak Motion Team",
    role: "",
    company: "Peak Motion",
    detail: "Fitness Wear \u00b7 Europe \u00b7 Shopify",
    pages: ["home", "ecommerce-marketing"],
    approved: true,
  },
  {
    project: "dermalyft",
    quote:
      "Creating a premium experience while building customer confidence was important for our brand. The team brought our vision to life with an elegant storefront, organized product collections and thoughtful details throughout the customer journey. We particularly liked how the design balances luxury with product education and trust.",
    name: "Dermalyft Team",
    role: "",
    company: "Dermalyft",
    detail: "Skincare & Beauty Tech \u00b7 United States & International \u00b7 Shopify",
    pages: ["shopify-development", "conversion-rate-optimization"],
    approved: true,
  },
  {
    project: "glo",
    quote:
      "Bringing multiple brands together under one digital experience was a big project for us. The team helped create a unified Shopify Plus platform while giving each brand its own identity. We also appreciated how the new experience makes it easier for families, retail partners and other visitors to find exactly what they need.",
    name: "The Glo Companies Team",
    role: "",
    company: "The Glo Companies",
    detail: "Sensory Toys & Fulfillment \u00b7 United States \u00b7 Shopify Plus",
    pages: ["shopify-development", "white-label-shopify"],
    approved: true,
  },
  {
    project: "moodup",
    quote:
      "We wanted our website to feel as fun and approachable as our brand while clearly communicating what makes our products different. The team helped us build a vibrant storefront with a simple shopping journey, engaging product storytelling and convenient subscription options. It brought the personality of Moo'd Up into the online experience.",
    name: "Moo'd Up Team",
    role: "",
    company: "Moo'd Up",
    detail: "Food & Beverage \u00b7 United States \u00b7 Shopify",
    pages: ["ecommerce-marketing", "conversion-rate-optimization"],
    approved: true,
  },
];

/** Approved testimonials for a page (max `limit`). */
export function testimonialsFor(page: TestimonialPage, limit = 3) {
  return testimonials.filter((t) => t.approved && t.pages.includes(page)).slice(0, limit);
}
