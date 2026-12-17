import { memo, useState, useEffect, useCallback } from "react";
import { OWNER, CERTIFICATIONS } from "../../constants/data";
import { useHaptics } from "../../hooks/useHaptics";
import styles from "./Hero.module.css";

function getScrollBehavior() {
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "auto";
  }
  return "smooth";
}

function Hero({ onOpenResume }) {
  const [colomboTime, setColomboTime] = useState("");
  const { triggerTapHaptic } = useHaptics();

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Colombo",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        setColomboTime(now);
      } catch (err) {
        setColomboTime("08:00 AM");
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleResume = useCallback(() => {
    triggerTapHaptic();
    if (onOpenResume) {
      onOpenResume();
      return;
    }
    const a = document.createElement("a");
    a.href = OWNER.resumeUrl;
    a.download = "Nisadu_Nimsitha_Resume.pdf";
    a.click();
  }, [onOpenResume, triggerTapHaptic]);

  const scrollTo = useCallback(
    (id) => {
      triggerTapHaptic();
      document.getElementById(id)?.scrollIntoView({ behavior: getScrollBehavior() });
    },
    [triggerTapHaptic]
  );

  return (
    <section id="home" className={styles.hero}>
      <div className={styles.content} data-spotlight="true">
        <div className={styles.tagRow}>
          <p className={styles.tag}>
            {OWNER.availability} · {OWNER.university}
          </p>
          <span className={styles.timeTag}>
            Colombo, LK {colomboTime ? `· ${colomboTime}` : "· UTC+5:30"}
          </span>
        </div>

        <h1 className={styles.name}>{OWNER.name}</h1>

        <div className={styles.roleRow}>
          <span className={styles.roleBadge}>{OWNER.title}</span>
        </div>

        <p className={styles.headline}>{OWNER.heroHeadline}</p>

        <p className={styles.sub}>{OWNER.heroDescription}</p>

        <div className={styles.ctas}>
          <button
            type="button"
            className={styles.ctaPrimary}
            onClick={() => scrollTo("projects")}
          >
            View Projects
          </button>
          <button
            type="button"
            className={styles.ctaSecondary}
            onClick={handleResume}
            title="Preview CV in-browser"
          >
            Preview CV
          </button>
          <button
            type="button"
            className={styles.ctaTertiary}
            onClick={() => scrollTo("contact")}
          >
            Contact Me
          </button>
        </div>

        <div className={styles.socials} aria-label="Direct profile and CV links">
          <a
            href={OWNER.github}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <span>GitHub</span>
            <span className={styles.linkArrow} aria-hidden="true">↗</span>
          </a>

          <a
            href={OWNER.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
            <span>LinkedIn</span>
            <span className={styles.linkArrow} aria-hidden="true">↗</span>
          </a>

          <a
            href={OWNER.resumeUrl}
            download="Nisadu_Nimsitha_CV.pdf"
            className={styles.socialLink}
            onClick={triggerTapHaptic}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Download CV</span>
          </a>

          <a
            href={`mailto:${OWNER.email}`}
            className={styles.socialLink}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            <span>Email</span>
          </a>
        </div>

        {/* 4 Impact Metrics */}
        <div className={styles.metricsGrid} aria-label="Key project and certification metrics">
          <div className={styles.metricCard} data-spotlight="true">
            <span className={styles.metricVal}>100 <span className={styles.metricUnit}>VUs</span></span>
            <span className={styles.metricLabel}>Peak Load Tested (0% Errors)</span>
          </div>

          <div className={styles.metricCard} data-spotlight="true">
            <span className={styles.metricVal}>6 <span className={styles.metricUnit}>Services</span></span>
            <span className={styles.metricLabel}>Microservices (k3s on EC2)</span>
          </div>

          <div className={styles.metricCard} data-spotlight="true">
            <span className={styles.metricVal}>{CERTIFICATIONS.length} <span className={styles.metricUnit}>Certs</span></span>
            <span className={styles.metricLabel}>AWS, Cisco, LF, IBM, KodeKloud &amp; GitOps</span>
          </div>

          <div className={styles.metricCard} data-spotlight="true">
            <span className={styles.metricVal}>OIDC <span className={styles.metricUnit}>+ Trivy</span></span>
            <span className={styles.metricLabel}>Zero-Secret CI/CD &amp; Scanning</span>
          </div>
        </div>
      </div>

      <div className={styles.avatarWrap}>
        <div className={styles.ring1} />
        <div className={styles.ring2} />

        <div className={styles.avatar}>
          <picture className={styles.avatarPicture}>
            <source srcSet="/Nisadu.webp" type="image/webp" />
            <img
              src="/Nisadu.jpeg"
              alt={OWNER.name}
              width={255}
              height={295}
              decoding="async"
              fetchPriority="high"
              className={styles.avatarImg}
              onError={(e) => {
                e.target.style.display = "none";
                const mono = e.target.closest(`.${styles.avatar}`)?.querySelector(`.${styles.monogram}`);
                if (mono) mono.style.display = "flex";
              }}
            />
          </picture>
          <div className={styles.monogram} style={{ display: "none", position: "absolute" }}>
            N
          </div>
        </div>

        <div className={styles.badge}>Colombo, LK · CS Undergraduate</div>
      </div>
    </section>
  );
}

export default memo(Hero);
