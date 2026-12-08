import type { Project } from "@/content/work";
import styles from "./Outcomes.module.css";

/** Outcome statements as large numbered rows. (Results and the client quote sit in CaseNumbers, near the top.) */
export function Outcomes({ project }: { project: Project }) {
  return (
    <div className={styles.wrap}>
      <ol role="list" className={styles.list} data-reveal-stagger="0.08">
        {project.outcomes.map((o, i) => (
          <li key={o} className={styles.item}>
            <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
            <span className={styles.text}>{o}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
