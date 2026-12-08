/**
 * Client testimonials for the homepage and service pages.
 *
 * Only entries with `approved: true` are shown. The quotes below are DRAFT wording written from
 * each project, for the client to edit and sign off: publishing a quote a client has not
 * approved would present invented words as theirs (and breaks the FTC rule on fake reviews).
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
  role: string;
  company: string;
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
      "Our products need explaining, and the new store finally does that without slowing anyone down. Customers understand what they are buying, and our team can update the site without calling a developer.",
    name: "",
    role: "Founder",
    company: "The ThermoLab",
    pages: ["home", "shopify-development"],
    approved: false,
  },
  {
    project: "heybuddy",
    quote:
      "A smart pet tag is a new idea for most people. The team turned it into a store that explains it in a few scrolls, and it works the way our customers shop: on their phones, straight from social.",
    name: "",
    role: "Founder",
    company: "HeyBuddy",
    pages: ["home", "conversion-rate-optimization"],
    approved: false,
  },
  {
    project: "peak-motion",
    quote:
      "Every drop needed to feel like an event. The store gives each collection its own story, and launches are much easier to run than before.",
    name: "",
    role: "Founder",
    company: "Peak Motion",
    pages: ["home", "ecommerce-marketing"],
    approved: false,
  },
  {
    project: "dermalyft",
    quote:
      "The store feels as premium as our products, and the before-and-after proof and expert contact make it much easier for hesitant buyers to trust us.",
    name: "",
    role: "Founder",
    company: "Dermalyft",
    pages: ["shopify-development", "conversion-rate-optimization"],
    approved: false,
  },
  {
    project: "glo",
    quote:
      "One site now tells the story of all our brands and gives wholesale partners a clear way in. The team was organised, easy to work with and delivered on schedule.",
    name: "",
    role: "Marketing Lead",
    company: "The Glo Companies",
    pages: ["shopify-development", "white-label-shopify"],
    approved: false,
  },
  {
    project: "moodup",
    quote:
      "The nutrition story is clear within seconds, and the subscription and bundle options make it simple for a first order to become a habit.",
    name: "",
    role: "Founder",
    company: "Moo'd Up",
    pages: ["ecommerce-marketing", "conversion-rate-optimization"],
    approved: false,
  },
];

/** Approved testimonials for a page (max `limit`). */
export function testimonialsFor(page: TestimonialPage, limit = 3) {
  return testimonials.filter((t) => t.approved && t.pages.includes(page)).slice(0, limit);
}
