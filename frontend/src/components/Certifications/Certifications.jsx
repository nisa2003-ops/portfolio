import { lazy, memo, Suspense, useCallback, useMemo, useState } from "react";
import FadeIn from "../FadeIn";
import { CERTIFICATIONS } from "../../constants/data";
import { useHaptics } from "../../hooks/useHaptics";
import styles from "./Certifications.module.css";

const CertificateModal = lazy(() => import("./CertificateModal"));

function Certifications() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { triggerTapHaptic } = useHaptics();

  const ordered = useMemo(() => {
    const priority = ["cert-13", "cert-12", "cert-11", "cert-10", "cert-9", "cert-8", "cert-5", "cert-3", "cert-4", "cert-1", "cert-2"];
    const rank = (id) => (priority.includes(id) ? priority.indexOf(id) : priority.length);
    return [...CERTIFICATIONS].sort((a, b) => rank(a.id) - rank(b.id));
  }, []);

  const issuerGroups = [
    {
      id: "aws",
      label: "AWS",
      fullName: "Amazon Web Services (AWS)",
      logo: "/certifications/aws.svg",
      logoBackground: "#ffffff",
      accentColor: "#f59e0b",
      statClass: styles.statCountAmber,
      statLabel: "AWS",
      match: (c) => c.issuerShort === "AWS",
    },
    {
      id: "kodekloud",
      label: "KodeKloud",
      fullName: "KodeKloud Engineer",
      logo: "/certifications/kodekloud.svg",
      logoBackground: "#111827",
      accentColor: "#10b981",
      statClass: styles.statCountEmerald,
      statLabel: "KodeKloud",
      match: (c) => c.issuerShort === "KodeKloud",
    },
    {
      id: "cisco",
      label: "Cisco",
      fullName: "Cisco Networking Academy",
      logo: "/certifications/cisco.svg",
      logoBackground: "#ffffff",
      accentColor: "#00bceb",
      statClass: styles.statCountCyan,
      statLabel: "Cisco",
      match: (c) => c.issuerShort === "Cisco",
    },
    {
      id: "linux-foundation",
      label: "Linux Foundation",
      fullName: "The Linux Foundation",
      logo: "/certifications/linuxfoundation.svg",
      logoBackground: "#ffffff",
      accentColor: "#0091ff",
      statClass: styles.statCountCyan,
      statLabel: "Linux Foundation",
      match: (c) => c.issuerShort === "Linux Foundation",
    },
    {
      id: "platform-engineering",
      label: "Platform Engineering",
      fullName: "PlatformEngineering.org",
      logo: "/certifications/platformengineering.svg",
      logoBackground: "#1e1b4b",
      accentColor: "#ef4444",
      statClass: styles.statCountRed,
      statLabel: "Platform Eng",
      match: (c) => c.issuerShort === "Platform Eng",
    },
    {
      id: "ibm",
      label: "IBM",
      fullName: "IBM",
      logo: "/certifications/ibm.svg",
      logoBackground: "#ffffff",
      accentColor: "#4589ff",
      statClass: styles.statCountBlue,
      statLabel: "IBM",
      match: (c) => c.issuerShort === "IBM",
    },
  ].map((group) => ({
    ...group,
    certs: ordered.filter(group.match),
  })).filter((group) => group.certs.length > 0);

  const totalCount = CERTIFICATIONS.length;

  const categories = [
    { id: "all", label: "All Credentials", count: totalCount },
    ...issuerGroups.map((group) => ({
      id: group.id,
      label: group.label,
      count: group.certs.length,
    })),
  ];

  const visibleGroups = issuerGroups.filter((group) => group.id === activeFilter);
  const visibleAllCerts = showAll ? ordered : ordered.slice(0, 6);

  const handleFilterChange = (categoryId) => {
    triggerTapHaptic();
    setActiveFilter(categoryId);
    setShowAll(false);
  };

  const handleOpenModal = (cert) => {
    triggerTapHaptic();
    setSelectedCert(cert);
    setIsModalOpen(true);
  };

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const renderCertCard = (cert, i) => (
    <FadeIn key={cert.id} delay={0.05 * i}>
      <article
        className={styles.card}
        data-spotlight="true"
        style={{
          "--cert-accent": cert.accentColor || "#38bdf8",
        }}
        onClick={() => handleOpenModal(cert)}
      >
        {/* Brand Aura Edge Highlight */}
        <div className={styles.cardGlowBorder} />

        {/* Top Card Bar: Logo + Issuer Tag + Verified Pill */}
        <div className={styles.top}>
          <div className={styles.logoWrap}>
            <span
              className={styles.iconBox}
              style={{ background: cert.logoBackground || "#ffffff" }}
            >
              <img
                className={styles.logo}
                src={cert.logo}
                alt={cert.logoAlt || cert.title}
                width={28}
                height={28}
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className={styles.issuerShortTag}>{cert.issuerShort || cert.platform}</span>
          </div>

          <span className={styles.verifiedChip}>
            <span className={styles.pulseGreenDot} />
            {cert.verificationType?.includes("Credly")
              ? "Credly"
              : cert.verificationType?.includes("Virtualbadge")
                ? "Virtualbadge"
                : cert.issuerShort || "Verified"}
          </span>
        </div>

        {/* Certificate Title */}
        <h3 className={styles.title}>{cert.title}</h3>

        {/* Competency Skill Tags */}
        {cert.skills && (
          <div className={styles.skillTagsRow}>
            {cert.skills.slice(0, 3).map((skill) => (
              <span key={skill} className={styles.skillTag}>
                {skill}
              </span>
            ))}
            {cert.skills.length > 3 && (
              <span className={styles.skillTagMore}>+{cert.skills.length - 3}</span>
            )}
          </div>
        )}

        {/* Bottom Card Bar: Date + Interactive Actions */}
        <div className={styles.bottom}>
          <span className={styles.date}>{cert.date}</span>

          <div className={styles.cardActionsRow}>
            <button
              type="button"
              className={styles.inspectBtn}
              onClick={(e) => {
                e.stopPropagation();
                handleOpenModal(cert);
              }}
              title="Inspect Credential"
            >
              Inspect
            </button>

            <a
              href={cert.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.directVerifyBtn}
              onClick={(e) => {
                e.stopPropagation();
                triggerTapHaptic();
              }}
              title="Verify Official Credential in New Tab"
              aria-label={`Verify ${cert.title}`}
            >
              ↗
            </a>
          </div>
        </div>
      </article>
    </FadeIn>
  );

  return (
    <section id="certifications" className={styles.section}>
      <div className="section-inner">
        {/* Section Header */}
        <FadeIn>
          <p className="section-label">Credential Vault</p>
        </FadeIn>
        <FadeIn delay={0.1}>
          <h2 className="section-title">Courses &amp; Certifications</h2>
        </FadeIn>
        <FadeIn delay={0.15}>
          <p className="section-description">
            Verified engineering credentials across Cloud Architecture, CI/CD Delivery Pipelines, Enterprise Networking, and Linux/Kubernetes runtime systems.
          </p>
        </FadeIn>

        {/* ── TOP TELEMETRY STATS BAR (Dynamic Auto-Calculated Counts) ── */}
        <FadeIn delay={0.2}>
          <div className={styles.telemetryStatBar}>
            <div className={`${styles.statChip} ${styles.statChipPrimary}`}>
              <span className={styles.statCount}>{totalCount}</span>
              <span className={styles.statName}>Total Credentials</span>
            </div>
            <div className={styles.statDivider} />
            <div className={`${styles.statChip} ${styles.statChipPrimary}`}>
              <span className={styles.statCountGreen}>
                <span className={styles.pulseGreenDot} /> 100%
              </span>
              <span className={styles.statName}>Registry Verified</span>
            </div>
            {issuerGroups.map((group) => (
              <div key={group.id} style={{ display: "contents" }}>
                <div className={styles.statDivider} />
                <div className={`${styles.statChip} ${styles.statChipVendor}`}>
                  <span className={group.statClass}>{group.certs.length}x</span>
                  <span className={styles.statName}>{group.statLabel}</span>
                </div>
              </div>
            ))}
          </div>
        </FadeIn>

        {/* ── CATEGORY FILTER TABS ── */}
        <FadeIn delay={0.25}>
          <div className={styles.filterTabsRow} role="tablist" aria-label="Certification categories">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === cat.id}
                className={`${styles.filterTab} ${activeFilter === cat.id ? styles.filterTabActive : ""}`}
                onClick={() => handleFilterChange(cat.id)}
              >
                <span>{cat.label}</span>
                <span className={styles.filterCountBadge}>{cat.count}</span>
              </button>
            ))}
          </div>
        </FadeIn>

        {/* ── CREDENTIALS VIEW: PRIORITY ORDER FOR ALL, ISSUER SECTION WHEN FILTERED ── */}
        {activeFilter === "all" ? (
          <>
            <div className={styles.grid}>
              {visibleAllCerts.map((cert, i) => renderCertCard(cert, i))}
            </div>

            {ordered.length > 6 && (
              <FadeIn delay={0.1}>
                <div className={styles.viewAllWrapper}>
                  <button
                    type="button"
                    className={styles.viewAllBtn}
                    onClick={() => {
                      triggerTapHaptic();
                      setShowAll((prev) => !prev);
                    }}
                    aria-expanded={showAll}
                  >
                    <span>
                      {showAll
                        ? "Show Fewer Certifications"
                        : `View All Certifications (${ordered.length})`}
                    </span>
                    <span className={styles.viewAllIcon}>{showAll ? "↑" : "↓"}</span>
                  </button>
                </div>
              </FadeIn>
            )}
          </>
        ) : (
          <div className={styles.issuerSections}>
            {visibleGroups.map((group) => (
              <div key={group.id} className={styles.issuerSection}>
                <FadeIn>
                  <div className={styles.issuerSectionHeader}>
                    <div className={styles.issuerTitleGroup}>
                      <span
                        className={styles.issuerSectionIconBox}
                        style={{ background: group.logoBackground }}
                      >
                        <img
                          src={group.logo}
                          alt={group.fullName}
                          width={22}
                          height={22}
                          className={styles.issuerSectionLogo}
                          loading="lazy"
                          decoding="async"
                        />
                      </span>
                      <div className={styles.issuerTitleText}>
                        <h3 className={styles.issuerSectionTitle}>{group.fullName}</h3>
                      </div>
                    </div>
                    <div className={styles.issuerSectionLine} />
                    <span
                      className={styles.issuerSectionCount}
                      style={{ "--issuer-accent": group.accentColor }}
                    >
                      {group.certs.length} {group.certs.length === 1 ? "Certificate" : "Certificates"}
                    </span>
                  </div>
                </FadeIn>

                <div className={styles.grid}>
                  {group.certs.map((cert, i) => renderCertCard(cert, i))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── HIGH-FIDELITY CREDENTIAL MODAL (Concept 2 Integration) ── */}
      {isModalOpen && (
        <Suspense fallback={null}>
          <CertificateModal
            certificate={selectedCert}
            isOpen={isModalOpen}
            onClose={handleCloseModal}
          />
        </Suspense>
      )}
    </section>
  );
}

export default memo(Certifications);
