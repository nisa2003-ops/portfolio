import { memo } from "react";
import FadeIn from "../FadeIn";
import { OWNER } from "../../constants/data";
import EngineeringHighlights from "./EngineeringHighlights";
import styles from "./About.module.css";

function About() {
  return (
    <section id="about" className={styles.section}>
      <div className="section-inner">
        <FadeIn>
          <p className="section-label">About</p>
        </FadeIn>

        <div className={styles.grid}>
          <FadeIn delay={0.1}>
            <h2 className="section-title">
              Practical engineering from code to cloud infrastructure.
            </h2>
          </FadeIn>

          <FadeIn delay={0.2}>
            <div className={styles.body}>
              {OWNER.bio.map((para, i) => (
                <p key={i} className={styles.para}>{para}</p>
              ))}
            </div>
          </FadeIn>
        </div>

        {/* Engineering Highlights backed by actual project work */}
        <FadeIn delay={0.25}>
          <EngineeringHighlights />
        </FadeIn>
      </div>
    </section>
  );
}

export default memo(About);
