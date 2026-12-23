import { memo, useState, useEffect, useCallback } from "react";
import { BrandGithub } from "pulsoicon-react/icons/brand-github";
import { BrandLinkedin } from "pulsoicon-react/icons/brand-linkedin";
import { Download } from "pulsoicon-react/icons/download";
import { Mail } from "pulsoicon-react/icons/mail";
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
            <BrandGithub size={15} aria-hidden="true" />
            <span>GitHub</span>
            <span className={styles.linkArrow} aria-hidden="true">↗</span>
          </a>

          <a
            href={OWNER.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
          >
            <BrandLinkedin size={15} aria-hidden="true" />
            <span>LinkedIn</span>
            <span className={styles.linkArrow} aria-hidden="true">↗</span>
          </a>

          <a
            href={OWNER.resumeUrl}
            download="Nisadu_Nimsitha_CV.pdf"
            className={styles.socialLink}
            onClick={triggerTapHaptic}
          >
            <Download size={15} aria-hidden="true" />
            <span>Download CV</span>
          </a>

          <a
            href={`mailto:${OWNER.email}`}
            className={styles.socialLink}
          >
            <Mail size={15} aria-hidden="true" />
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
