import { lazy, Suspense } from "react";
import { PROJECTS } from "../../constants/data";
import { useHaptics } from "../../hooks/useHaptics";
import styles from "./ProjectCaseStudy.module.css";

const LankaMicroJobDetail = lazy(() => import("./LankaMicroJobDetail"));
const CloudOpsPlatformDetail = lazy(() => import("./CloudOpsPlatformDetail"));
const DengueRiskDetail = lazy(() => import("./DengueRiskDetail"));
const LankaTopologyVisual = lazy(() => import("./visuals/LankaTopologyVisual"));
const CloudOpsBlueprintVisual = lazy(() => import("./visuals/CloudOpsBlueprintVisual"));
const DengueMlopsVisual = lazy(() => import("./visuals/DengueMlopsVisual"));

function CaseStudyFallback() {
  return (
    <section className={styles.section} aria-busy="true">
      <div className="section-inner">
        <div className={styles.notFoundCard}>
          <p className={styles.eyebrow}>Loading Project Details</p>
          <p className={styles.tagline}>Preparing architecture view and verification metrics...</p>
        </div>
      </div>
    </section>
  );
}

const CASE_STUDY_SLUGS = [
  "lanka-microjob",
  "cloudops-platform",
  "dengue-risk-mlops",
];

function FeatureIcon({ type }) {
  switch (type) {
    case "gateway":
    case "vpc":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="8" rx="2" />
          <rect x="2" y="14" width="20" height="8" rx="2" />
          <line x1="6" y1="6" x2="6.01" y2="6" />
          <line x1="6" y1="18" x2="6.01" y2="18" />
        </svg>
      );
    case "security":
    case "oidc":
    case "audit":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "db":
    case "filter":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
          <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
        </svg>
      );
    case "perf":
    case "metrics":
    case "model":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      );
    case "cicd":
    case "rollback":
    case "mlflow":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </svg>
      );
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        </svg>
      );
  }
}

export default function ProjectCaseStudy({
  slug,
  onBackToProjects,
  onNavigateCaseStudy,
  onOpenArchitecture,
}) {
  const { triggerTapHaptic } = useHaptics();

  if (slug === "lanka-microjob") {
    return (
      <Suspense fallback={<CaseStudyFallback />}>
        <LankaMicroJobDetail
          onBackToProjects={onBackToProjects}
          onNavigateCaseStudy={onNavigateCaseStudy}
          onOpenArchitecture={onOpenArchitecture}
        />
      </Suspense>
    );
  }

  if (slug === "cloudops-platform") {
    return (
      <Suspense fallback={<CaseStudyFallback />}>
        <CloudOpsPlatformDetail
          onBackToProjects={onBackToProjects}
          onNavigateCaseStudy={onNavigateCaseStudy}
          onOpenArchitecture={onOpenArchitecture}
        />
      </Suspense>
    );
  }

  if (slug === "dengue-risk-mlops") {
    return (
      <Suspense fallback={<CaseStudyFallback />}>
        <DengueRiskDetail
          onBackToProjects={onBackToProjects}
          onNavigateCaseStudy={onNavigateCaseStudy}
          onOpenArchitecture={onOpenArchitecture}
        />
      </Suspense>
    );
  }

  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    return (
      <section className={styles.section}>
        <div className="section-inner">
          <div className={styles.notFoundCard}>
            <p className={styles.eyebrow}>Project Details Not Found</p>
            <h1 className={styles.title}>Project route not available</h1>
            <p className={styles.tagline}>
              The requested project details page could not be found. Return to the projects section to explore all engineering architectures.
            </p>
            <a
              href="/#projects"
              className={styles.backBtn}
              onClick={(e) => {
                triggerTapHaptic();
                if (onBackToProjects) {
                  e.preventDefault();
                  onBackToProjects();
                }
              }}
            >
              ← Back to Portfolio
            </a>
          </div>
        </div>
      </section>
    );
  }

  const caseStudyProjects = CASE_STUDY_SLUGS.map((s) =>
    PROJECTS.find((p) => p.slug === s)
  ).filter(Boolean);
  const currentIdx = caseStudyProjects.findIndex((p) => p.slug === slug);
  const prevProject = currentIdx > 0 ? caseStudyProjects[currentIdx - 1] : null;
  const nextProject =
    currentIdx >= 0 && currentIdx < caseStudyProjects.length - 1
      ? caseStudyProjects[currentIdx + 1]
      : null;

  const handleRouteClick = (e, route) => {
    triggerTapHaptic();
    if (
      onNavigateCaseStudy &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      e.button === 0
    ) {
      e.preventDefault();
      onNavigateCaseStudy(route);
    }
  };

  const renderArchitectureVisual = () => {
    if (project.slug === "lanka-microjob") {
      return (
        <Suspense fallback={null}>
          <LankaTopologyVisual
            onExpandArchitecture={() => onOpenArchitecture?.("lanka-microjob")}
          />
        </Suspense>
      );
    }
    if (project.slug === "cloudops-platform") {
      return (
        <Suspense fallback={null}>
          <CloudOpsBlueprintVisual
            onExpandArchitecture={() => onOpenArchitecture?.("cloudops-platform")}
          />
        </Suspense>
      );
    }
    if (project.slug === "dengue-risk-mlops") {
      return (
        <Suspense fallback={null}>
          <DengueMlopsVisual
            onExpandArchitecture={() => onOpenArchitecture?.("dengue-risk-mlops")}
          />
        </Suspense>
      );
    }
    return null;
  };

  return (
    <section className={styles.section} aria-labelledby="case-study-title">
      <div className="section-inner">
        {/* Top Back Button & Meta */}
        <div className={styles.topBar}>
          <a
            href="/#projects"
            className={styles.backBtn}
            onClick={(e) => {
              triggerTapHaptic();
              if (onBackToProjects) {
                e.preventDefault();
                onBackToProjects();
              }
            }}
          >
            ← Back to Portfolio
          </a>

          <span className={styles.metaPill}>
            Project {project.number} · {project.categoryLabel} · {project.status}
          </span>
        </div>

        {/* Hero Title & Tagline */}
        <header className={styles.headerBlock}>
          <h1 id="case-study-title" className={styles.title}>
            {project.title}
          </h1>
          <p className={styles.tagline}>{project.subtitle} - {project.problemStatement}</p>
        </header>

        {/* Section 1: Project Overview (2-Column Split matching reference layout) */}
        <div className={styles.overviewGrid}>
          <div className={styles.overviewLeft}>
            <h2 className={styles.blockHeading}>Project Overview</h2>

            <div className={styles.paragraphsList}>
              {(project.overviewParagraphs || [project.description]).map((para) => (
                <p key={para} className={styles.overviewPara}>
                  {para}
                </p>
              ))}
            </div>

            {project.keyCapabilityHighlight && (
              <div className={styles.calloutBox}>
                <p className={styles.calloutText}>{project.keyCapabilityHighlight}</p>
              </div>
            )}

            {project.teamContext?.placeholderNote && (
              <p className={styles.placeholderBox}>
                {project.teamContext.placeholderNote}
              </p>
            )}
          </div>

          <div className={styles.overviewRight}>
            <div className={styles.snapshotCard}>
              <div className={styles.snapshotHeader}>
                <span className={styles.snapshotEyebrow}>Architecture Snapshot</span>
                <button
                  type="button"
                  className={styles.expandBtn}
                  onClick={() => {
                    triggerTapHaptic();
                    onOpenArchitecture?.(project.slug);
                  }}
                >
                  Interactive Fullscreen ⤢
                </button>
              </div>

              {project.verificationMetrics && (
                <div className={styles.metricsGrid}>
                  {project.verificationMetrics.map((m) => (
                    <div key={m.label} className={styles.metricTile}>
                      <span className={styles.metricLabel}>{m.label}</span>
                      <strong className={styles.metricValue}>{m.value}</strong>
                    </div>
                  ))}
                </div>
              )}

              {project.architecture && (
                <div className={styles.archPathList}>
                  <span className={styles.subLabel}>System Flow</span>
                  <div className={styles.archFlowItems}>
                    {project.architecture.map((node, idx) => (
                      <div key={node} className={styles.archFlowNode}>
                        <span className={styles.archFlowIndex}>0{idx + 1}</span>
                        <span>{node}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {project.testingDetails && (
                <p className={styles.testingSummary}>{project.testingDetails}</p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Key Features (3x2 Grid matching reference layout) */}
        {project.keyFeatures && (
          <div className={styles.sectionBlock}>
            <h2 className={styles.sectionHeading}>Key Features &amp; Engineering Highlights</h2>
            <div className={styles.featuresGrid}>
              {project.keyFeatures.map((feat) => (
                <article key={feat.title} className={styles.featureCard}>
                  <div className={styles.featureIconBadge}>
                    <FeatureIcon type={feat.icon} />
                  </div>
                  <h3 className={styles.featureTitle}>{feat.title}</h3>
                  <p className={styles.featureDesc}>{feat.description}</p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Technologies Used (4-Column Grid matching reference layout) */}
        {project.technologiesDetailed && (
          <div className={styles.sectionBlock}>
            <h2 className={styles.sectionHeading}>Technologies Used</h2>
            <div className={styles.techGrid}>
              {project.technologiesDetailed.map((tech) => (
                <article key={tech.name} className={styles.techCard}>
                  <h3 className={styles.techName}>{tech.name}</h3>
                  <p className={styles.techDesc}>{tech.description}</p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Section 4: Interactive Architecture & Pipeline */}
        <div className={styles.sectionBlock}>
          <div className={styles.sectionHeaderRow}>
            <div>
              <h2 className={styles.sectionHeading}>Interactive Architecture &amp; Pipeline</h2>
              <p className={styles.sectionSub}>
                Click any component in the diagram below to inspect what it does, its upstream/downstream flow, and configuration details.
              </p>
            </div>
            <button
              type="button"
              className={styles.expandBtn}
              onClick={() => {
                triggerTapHaptic();
                onOpenArchitecture?.(project.slug);
              }}
            >
              Open Fullscreen Explorer ⤢
            </button>
          </div>

          <div className={styles.interactiveHolder}>{renderArchitectureVisual()}</div>

          {project.pipelineSteps && (
            <div className={styles.pipelineStack}>
              {project.pipelineSteps.map((step) => (
                <div key={step.step} className={styles.pipelineStepCard}>
                  <h3 className={styles.pipelineStepTitle}>{step.step}</h3>
                  <p className={styles.pipelineStepDesc}>{step.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 5: Challenges & Solutions */}
        {project.challengesAndSolutions && (
          <div className={styles.sectionBlock}>
            <h2 className={styles.sectionHeading}>Challenges &amp; Solutions</h2>
            <div className={styles.challengesStack}>
              {project.challengesAndSolutions.map((item) => (
                <article key={item.title} className={styles.challengeCard}>
                  <h3 className={styles.challengeTitle}>{item.title}</h3>
                  <p className={styles.challengeLine}>
                    <span className={styles.challengeLabel}>Challenge:</span>{" "}
                    {item.challenge}
                  </p>
                  <p className={styles.solutionLine}>
                    <span className={styles.solutionLabel}>Solution:</span>{" "}
                    {item.solution}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Section 6: Key Learnings */}
        {project.keyLearnings && (
          <div className={styles.sectionBlock}>
            <h2 className={styles.sectionHeading}>Key Learnings</h2>
            <div className={styles.learningsBox}>
              <ul className={styles.learningsList}>
                {project.keyLearnings.map((learning) => (
                  <li key={learning} className={styles.learningItem}>
                    <span className={styles.learningCheck} aria-hidden="true">✓</span>
                    <span>{learning}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Section 7: Project Links & Pagination */}
        <div className={styles.sectionBlock}>
          <h2 className={styles.sectionHeading}>Project Links</h2>
          <div className={styles.projectLinksRow}>
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.linkBtnPrimary}
                onClick={triggerTapHaptic}
              >
                Visit Live Site ↗
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.linkBtnSecondary}
                onClick={triggerTapHaptic}
              >
                GitHub Repository ↗
              </a>
            )}
            {project.caseStudy && (
              <a
                href={project.caseStudy}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.linkBtnSecondary}
                onClick={triggerTapHaptic}
              >
                Medium Writeup ↗
              </a>
            )}
            <a
              href="/#projects"
              className={styles.linkBtnSecondary}
              onClick={(e) => {
                triggerTapHaptic();
                if (onBackToProjects) {
                  e.preventDefault();
                  onBackToProjects();
                }
              }}
            >
              Back to Projects
            </a>
          </div>

          <nav className={styles.caseNav} aria-label="Project details pagination">
            {prevProject ? (
              <a
                href={prevProject.route}
                className={styles.caseNavCard}
                onClick={(e) => handleRouteClick(e, prevProject.route)}
              >
                <span className={styles.caseNavDir}>← Previous Project</span>
                <strong className={styles.caseNavTitle}>
                  {prevProject.number} · {prevProject.title}
                </strong>
              </a>
            ) : (
              <div />
            )}

            {nextProject && (
              <a
                href={nextProject.route}
                className={`${styles.caseNavCard} ${styles.caseNavCardRight}`}
                onClick={(e) => handleRouteClick(e, nextProject.route)}
              >
                <span className={styles.caseNavDir}>Next Project →</span>
                <strong className={styles.caseNavTitle}>
                  {nextProject.number} · {nextProject.title}
                </strong>
              </a>
            )}
          </nav>
        </div>
      </div>
    </section>
  );
}
