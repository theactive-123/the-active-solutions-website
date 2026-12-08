import Image from "next/image";
import Link from "next/link";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { testimonialsFor, type TestimonialPage } from "@/content/testimonials";
import { caseStudyPath } from "@/content/work";
import styles from "./Testimonials.module.css";

const initials = (s: string) =>
  s
    .replace(/^the\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/**
 * Client testimonials for a page. Renders nothing until at least one client-approved quote is
 * listed for the page in src/content/testimonials.ts.
 */
export function Testimonials({ page, limit = 3 }: { page: TestimonialPage; limit?: number }) {
  const items = testimonialsFor(page, limit);
  if (!items.length) return null;
  return (
    <section className="section theme-sand" aria-labelledby="testimonials-title">
      <div className="container">
        <SectionHeader
          eyebrow="CLIENT WORDS"
          title={
            <span id="testimonials-title">
              What our clients <em>say</em>
            </span>
          }
        />
        <ul role="list" className={styles.grid} data-cards={items.length} data-reveal-stagger="0.1">
          {items.map((t) => (
            <li key={t.company} className={styles.card}>
              <figure>
                {t.result && <p className={styles.result}>{t.result}</p>}
                <blockquote className={styles.quote}>
                  <p>&ldquo;{t.quote}&rdquo;</p>
                </blockquote>
                <figcaption className={styles.person}>
                  <span className={styles.avatar} aria-hidden={t.photo ? undefined : true}>
                    {t.photo ? <Image src={t.photo} alt={`${t.name}, ${t.company}`} width={56} height={56} /> : initials(t.company)}
                  </span>
                  <span>
                    <b>{t.name}</b>
                    <span className={styles.role}>{[t.role, t.detail ?? t.company].filter(Boolean).join(", ")}</span>
                  </span>
                </figcaption>
              </figure>
              {t.project && (
                <Link href={caseStudyPath(t.project)} className={styles.link}>
                  Read the case study <span aria-hidden="true">→</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
