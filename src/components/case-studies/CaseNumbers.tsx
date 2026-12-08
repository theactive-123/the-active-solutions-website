import { testimonials } from "@/content/testimonials";
import type { Project } from "@/content/work";
import styles from "./CaseNumbers.module.css";

/**
 * Numbers box under the case study hero.
 * - With client-approved `project.results` it shows them as "Results".
 * - Without, it shows true delivery facts from the project data ("Project in numbers"):
 *   never invented performance figures.
 */
export function CaseNumbers({ project }: { project: Project }) {
  const results = project.results?.length ? project.results : null;
  // The client's approved quote (src/content/testimonials.ts), shown under the numbers.
  const quote = testimonials.find((t) => t.approved && t.project === project.slug);
  const weeks = project.timeline.match(/\d+/)?.[0];
  const items = results ?? [
    ...(weeks ? [{ value: weeks, label: `Weeks from kickoff to launch` }] : []),
    { value: String(project.features.length), label: "Custom storefront features shipped" },
    { value: String(project.services.length), label: `Services, one team: ${project.services.map((s) => s.label).join(", ")}` },
  ];
  return (
    <section className={`${styles.band} theme-paper`} aria-labelledby="numbers-title">
      <div className={`container ${styles.inner}`}>
        <h2 id="numbers-title" className={styles.label}>
          [ {results ? "RESULTS" : "PROJECT IN NUMBERS"} ]
        </h2>
        <dl className={styles.list} data-reveal-stagger="0.08">
          {items.map((r) => (
            <div key={r.label} className={styles.item}>
              <dd className={styles.value}>{r.value}</dd>
              <dt className={styles.text}>{r.label}</dt>
            </div>
          ))}
        </dl>
        {quote && (
          <figure className={styles.quote}>
            <blockquote>
              <p>&ldquo;{quote.quote}&rdquo;</p>
            </blockquote>
            <figcaption>
              <b>{quote.name}</b>
              {quote.role && `, ${quote.role}`}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
