import Image from "next/image";
import Link from "next/link";
import type { InsightAuthor } from "@/content/insights";
import styles from "./Article.module.css";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/** Author picture: WordPress/team photo, the brand mark for team posts, or initials. */
export function AuthorAvatar({ author, size }: { author: InsightAuthor; size: number }) {
  if (author.photo)
    return <Image src={author.photo} alt={author.name} width={size} height={size} className={styles.avatar} style={{ width: size, height: size }} />;
  if (author.team)
    return (
      <Image
        src="/images/brand/logo-mark.png"
        alt="The Active Solutions"
        width={size}
        height={size}
        className={`${styles.avatar} ${styles.brandAvatar}`}
        style={{ width: size, height: size }}
      />
    );
  return (
    <span className={`${styles.avatar} ${styles.initials}`} style={{ width: size, height: size }} aria-hidden="true">
      {initials(author.name)}
    </span>
  );
}

/** Sidebar card next to the article. */
export function AuthorCard({ author }: { author: InsightAuthor }) {
  return (
    <div className={styles.author}>
      <AuthorAvatar author={author} size={66} />
      <div>
        <p className={styles.authorName}>
          Written by <b>{author.name}</b>
        </p>
        {author.role && <p className={styles.authorRole}>{author.role}</p>}
      </div>
      <p className={styles.authorText}>Writes about Shopify builds, growth and the decisions behind them.</p>
      <Link href={author.bio.length ? "#about-author" : "/about"} className={styles.authorLink}>
        {author.bio.length ? "About the author" : "Meet the team"}
      </Link>
    </div>
  );
}

/** Full author box under the article: picture, name, role and the bio from WordPress. */
export function AuthorBox({ author }: { author: InsightAuthor }) {
  return (
    <section id="about-author" className={styles.authorBox} aria-labelledby="about-author-title">
      <AuthorAvatar author={author} size={96} />
      <div className={styles.authorBoxBody}>
        <p className={styles.authorBoxLabel}>[ ABOUT THE AUTHOR ]</p>
        <h2 id="about-author-title" className={styles.authorBoxName}>
          {author.name}
        </h2>
        {author.role && <p className={styles.authorRole}>{author.role}</p>}
        {author.bio.map((p) => (
          <p key={p.slice(0, 40)} className={styles.authorBoxBio}>
            {p}
          </p>
        ))}
        <Link href="/about" className={styles.authorLink}>
          Meet the team
        </Link>
      </div>
    </section>
  );
}
