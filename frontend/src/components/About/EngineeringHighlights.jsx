import { ENGINEERING_HIGHLIGHTS } from "../../constants/data";
import styles from "./EngineeringHighlights.module.css";

const ICONS = {
  cloud: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  ),
  shield: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  containers: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  metrics: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3v18h18" />
      <path d="m19 9-5 5-4-4-3 3" />
    </svg>
  ),
};

export default function EngineeringHighlights() {
  return (
    <div className={styles.wrapper} aria-labelledby="engineering-highlights-title">
      <div className={styles.headerRow}>
        <div>
          <p id="engineering-highlights-title" className={styles.eyebrow}>
            Engineering Highlights
          </p>
          <h3 className={styles.heading}>
            Core infrastructure and delivery capabilities backed by project work
          </h3>
        </div>
      </div>

      <div className={styles.grid}>
        {ENGINEERING_HIGHLIGHTS.map((item) => (
          <article key={item.id} className={styles.card} data-spotlight="true">
            <div className={styles.cardTop}>
              <div className={styles.iconBox}>
                {ICONS[item.icon] || ICONS.cloud}
              </div>
              <span className={styles.evidence}>{item.evidence}</span>
            </div>

            <h4 className={styles.cardTitle}>{item.title}</h4>
            <p className={styles.cardDesc}>{item.summary}</p>

            <div className={styles.tagsRow} aria-label={`${item.title} tools`}>
              {item.tags.map((tag) => (
                <span key={tag} className={styles.tag}>
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
