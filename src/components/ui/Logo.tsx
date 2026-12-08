import Image from "next/image";
import styles from "./Logo.module.css";

/** Brand lockup: red mark + "The Active Solutions" wordmark (inherits text colour). */
export function Logo({ className, size = "md", eager = false }: { className?: string; size?: "md" | "lg"; eager?: boolean }) {
  return (
    <span className={[styles.logo, styles[size], className].filter(Boolean).join(" ")}>
      {/* Eager only in the header; the footer copy loads lazily as it scrolls into view. */}
      <Image src="/images/brand/logo-mark.png" alt="The Active Solutions logo" width={78} height={72} className={styles.mark} loading={eager ? "eager" : "lazy"} />
      <span className={styles.word}>
        The <b>Active</b> Solutions
      </span>
    </span>
  );
}
