import { formatInsightDate, type Insight } from "@/content/insights";
import { AuthorAvatar } from "./AuthorCard";

/**
 * Byline: "By Mirza Abbas · 30 Oct 2026 · 16 min read" (author from WordPress, with photo) on the
 * article; "30 Oct 2026 · 6 min read" on cards.
 */
export function InsightMeta({ article, className, author = false }: { article: Insight; className?: string; author?: boolean }) {
  const parts = [
    <time key="date" dateTime={article.date}>
      {formatInsightDate(article.date)}
    </time>,
    <span key="read">{article.readingMinutes} min read</span>,
  ];
  return (
    <p className={className} style={{ alignItems: "center" }}>
      {author && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <AuthorAvatar author={article.author} size={32} />
          <span>
            By <b style={{ fontWeight: 600 }}>{article.author.name}</b>
          </span>
        </span>
      )}
      {parts.map((p, i) => (
        <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 20 }}>
          {(author || i > 0) && <span aria-hidden="true">·</span>}
          {p}
        </span>
      ))}
    </p>
  );
}
