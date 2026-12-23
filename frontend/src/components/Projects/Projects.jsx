import { lazy, memo, Suspense, useState } from "react";
import { BrandGithub } from "pulsoicon-react/icons/brand-github";
import FadeIn from "../FadeIn";
import { PROJECTS, PROJECT_FILTERS } from "../../constants/data";
import { useHaptics } from "../../hooks/useHaptics";
import styles from "./Projects.module.css";

const ArchitectureModal = lazy(() => import("./ArchitectureModal"));

function normalizeFilter(filterId) {
  if (!filterId) return "all";
  if (filterId === "ml-ai") return "ml-mlops";
  if (filterId === "systems") return "backend-distributed";
  return filterId;
}

function GitHubIcon() {
  return <BrandGithub size={15} aria-hidden="true" />;
}

function ExternalLinkIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

function FullDetailsLink({ route, title, onNavigateCaseStudy, onTap, className }) {
  if (!route) return null;

  const handleClick = (e) => {
    onTap?.();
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

  return (
    <a
      href={route}
      onClick={handleClick}
      className={className}
      aria-label={`View full project details for ${title}`}
    >
      <span>View Full Project Details</span>
      <span aria-hidden="true">→</span>
    </a>
  );
}

function MajorSummaryCard({ project, onNavigateCaseStudy, onTap }) {
  const isPrimary = project.featuredTier === "primary";
  const isSecondary = project.featuredTier === "secondary";

  return (
    <article
      className={`${styles.bentoCard} ${
        isPrimary
          ? styles.primaryFeaturedCard
          : isSecondary
            ? styles.secondaryFeaturedCard
            : styles.majorProjectCard
      }`}
      data-spotlight="true"
    >
      <div className={styles.cardStatusBar}>
        <div className={styles.statusChipsLeft}>
          <span className={styles.projectNumberPill}>Project {project.number}</span>
          {isPrimary && (
            <span className={styles.chipPrimaryFeatured}>Primary Featured</span>
          )}
          {isSecondary && (
            <span className={styles.chipSecondaryFeatured}>Featured Infrastructure</span>
          )}
          <span className={styles.chipStatus}>{project.status}</span>
          {project.teamContext?.isTeamProject && (
            <span className={styles.chipMeta}>3-Member Team</span>
          )}
        </div>
        <span className={styles.categoryMeta}>{project.categoryLabel}</span>
      </div>

      <div className={styles.cardBodyMinimal}>
        <div className={styles.titleBlock}>
          <h3 className={isPrimary ? styles.heroTitle : styles.majorTitle}>
            {project.title}
          </h3>
          {isPrimary && project.subtitle && (
            <p className={styles.projectSubtitle}>{project.subtitle}</p>
          )}
        </div>

        <p className={styles.projectDesc}>
          {project.shortDescription || project.description}
        </p>

        <div className={styles.tagPillsRow}>
          {project.tags.map((t) => (
            <span key={t} className={styles.tagPill}>
              {t}
            </span>
          ))}
        </div>

        <div className={styles.cardFooterActions}>
          <FullDetailsLink
            route={project.route}
            title={project.title}
            onNavigateCaseStudy={onNavigateCaseStudy}
            onTap={onTap}
            className={styles.detailsTextLink}
          />

          <div className={styles.footerRightLinks}>
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.liveSiteLink}
                onClick={onTap}
              >
                <span>Visit Live Site</span>
                <ExternalLinkIcon />
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.repoIconLink}
                onClick={onTap}
              >
                <GitHubIcon />
                <span>GitHub Repo</span>
                <ExternalLinkIcon />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function Projects({
  activeFilter: controlledFilter,
  onFilterChange,
  isArchModalOpen: controlledArchOpen,
  onArchModalChange,
  archProjectId: controlledArchProjectId,
  onNavigateCaseStudy,
} = {}) {
  const [internalFilter, setInternalFilter] = useState("all");
  const [internalArchOpen, setInternalArchOpen] = useState(false);
  const { triggerTapHaptic } = useHaptics();

  const activeFilter = normalizeFilter(controlledFilter ?? internalFilter);
  const setActiveFilter = onFilterChange ?? setInternalFilter;
  const isArchModalOpen = controlledArchOpen ?? internalArchOpen;
  const setIsArchModalOpen = onArchModalChange ?? setInternalArchOpen;
  const archProjectId = controlledArchProjectId ?? "lanka-microjob";

  // Always preserve exact PROJECTS ordering (01 -> 02 -> 03 -> 04 -> 05 -> 06)
  const filteredProjects =
    activeFilter === "all"
      ? PROJECTS
      : PROJECTS.filter((p) => p.categories?.includes(activeFilter));

  const primaryProject = filteredProjects.find((p) => p.id === "lanka-microjob");
  const secondaryMajorProjects = filteredProjects.filter(
    (p) => p.id === "cloudops" || p.id === "dengue"
  );
  const standardProjects = filteredProjects.filter(
    (p) => p.featuredTier === "standard"
  );

  return (
    <section id="projects" className={styles.section}>
      <div className="section-inner">
        <FadeIn>
          <p className="section-label">Projects</p>
        </FadeIn>
        <FadeIn delay={0.08}>
          <h2 className="section-title">
            Selected Work &amp;{" "}
            <span className="section-title-gradient">System Architectures</span>
          </h2>
        </FadeIn>
        <FadeIn delay={0.12}>
          <p className="section-description">
            Cloud infrastructure, distributed microservices, DevOps automation, and MLOps systems. Open full project details for interactive architecture diagrams, implementation breakdowns, and verification results.
          </p>
        </FadeIn>

        {/* Functional Category Filter Dock */}
        <FadeIn delay={0.15}>
          <div
            className={styles.filterDock}
            role="tablist"
            aria-label="Project domain filters"
          >
            {PROJECT_FILTERS.map((f) => {
              const count =
                f.id === "all"
                  ? PROJECTS.length
                  : PROJECTS.filter((p) => p.categories?.includes(f.id)).length;
              const isActive = activeFilter === f.id;

              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`${styles.filterPill} ${
                    isActive ? styles.filterPillActive : ""
                  }`}
                  onClick={() => {
                    triggerTapHaptic();
                    setActiveFilter(f.id);
                  }}
                >
                  <span>{f.label}</span>
                  <span className={styles.filterCount}>{count}</span>
                </button>
              );
            })}
          </div>
        </FadeIn>

        {/* Projects Grid */}
        <div key={activeFilter} className={styles.bentoGrid}>
          {/* 01 · Primary Featured Project (Span 12) */}
          {primaryProject && (
            <FadeIn delay={0.04} className={styles.heroSpan12}>
              <MajorSummaryCard
                project={primaryProject}
                onNavigateCaseStudy={onNavigateCaseStudy}
                onTap={triggerTapHaptic}
              />
            </FadeIn>
          )}

          {/* 02 · CloudOps Platform & 03 · Dengue Risk MLOps */}
          {secondaryMajorProjects.map((project, idx) => (
            <FadeIn
              key={project.id}
              delay={0.06 + idx * 0.04}
              className={
                secondaryMajorProjects.length === 1
                  ? styles.heroSpan12
                  : styles.span6
              }
            >
              <MajorSummaryCard
                project={project}
                onNavigateCaseStudy={onNavigateCaseStudy}
                onTap={triggerTapHaptic}
              />
            </FadeIn>
          ))}

          {/* Other Meaningful Projects (04, 05, 06) */}
          {standardProjects.length > 0 && (
            <div className={styles.secondarySectionHeader}>
              <h3 className={styles.secondaryDividerLabel}>
                Additional Engineering Projects
              </h3>
            </div>
          )}

          {standardProjects.map((project, idx) => (
            <FadeIn
              key={project.id}
              delay={0.05 * idx}
              className={styles.span4}
            >
              <article
                className={`${styles.bentoCard} ${styles.compactBentoCard}`}
                data-spotlight="true"
              >
                <div className={styles.compactHeader}>
                  <div className={styles.compactCategoryRow}>
                    <span className={styles.compactDomainTag}>
                      {project.number} · {project.categoryLabel}
                    </span>
                    <span className={styles.chipCompletedSimple}>
                      {project.status}
                    </span>
                  </div>
                  <h4 className={styles.compactTitle}>{project.title}</h4>
                  <p className={styles.compactDesc}>{project.description}</p>
                </div>

                <div className={styles.compactFooter}>
                  <div className={styles.tagPillsRow}>
                    {project.tags.map((t) => (
                      <span key={t} className={styles.tagPill}>
                        {t}
                      </span>
                    ))}
                  </div>

                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.compactLinkBtn}
                      aria-label={`View ${project.title} on GitHub`}
                      onClick={triggerTapHaptic}
                    >
                      <GitHubIcon />
                      <span>GitHub Repo</span>
                      <ExternalLinkIcon />
                    </a>
                  )}
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>

      {/* Expandable Architecture Modal (fallback when rendered standalone) */}
      {controlledArchOpen === undefined && isArchModalOpen && (
        <Suspense fallback={null}>
          <ArchitectureModal
            isOpen={isArchModalOpen}
            onClose={() => setIsArchModalOpen(false)}
            projectId={archProjectId}
          />
        </Suspense>
      )}
    </section>
  );
}

export default memo(Projects);
