import { useState, useEffect } from "react";
import { PROJECTS } from "../../constants/data";
import { useHaptics } from "../../hooks/useHaptics";
import LankaInteractiveArchitecture from "./visuals/LankaInteractiveArchitecture";
import styles from "./LankaMicroJobDetail.module.css";

const TOC_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture" },
  { id: "features", label: "Features" },
  { id: "tech-stack", label: "Tech Stack" },
  { id: "request-flow", label: "Request Flow" },
  { id: "testing", label: "Testing" },
  { id: "challenges", label: "Challenges" },
  { id: "screenshots", label: "Screenshots" },
  { id: "learnings", label: "Learnings" },
];

const CATEGORIZED_STACK = [
  { category: "Backend", items: ["Java", "Spring Boot"] },
  { category: "API Gateway", items: ["Spring Cloud Gateway"] },
  { category: "Containerization", items: ["Docker"] },
  { category: "Orchestration", items: ["Kubernetes / k3s (Self-Managed on EC2)"] },
  { category: "Cloud", items: ["AWS EC2", "Amazon ECR", "Amazon RDS", "AWS Elastic IP", "AWS VPC"] },
  { category: "CI/CD", items: ["AWS CodePipeline", "AWS CodeBuild"] },
  { category: "Database", items: ["PostgreSQL"] },
  { category: "Testing", items: ["k6"] },
  { category: "Frontend", items: ["React (Vercel)"] },
];

const REQUEST_FLOW_STEPS = [
  {
    step: "1. Client Ingress",
    flow: "End User → Vercel (React SPA) → AWS Elastic IP",
    detail:
      "Users access the React frontend hosted on Vercel, which issues HTTPS REST API requests toward the static AWS Elastic IP assigned to the Ubuntu EC2 host.",
  },
  {
    step: "2. API Gateway",
    flow: "Elastic IP → NodePort (:30900) → Spring Cloud Gateway (:9000)",
    detail:
      "Public API requests enter the self-managed k3s cluster via NodePort 30900 and terminate at Spring Cloud Gateway (:9000), keeping internal microservice ports private.",
  },
  {
    step: "3. Authentication & Request Routing",
    flow: "Gateway CORS & JWT Forwarding → /api/{users,jobs,match,broker,notify}/*",
    detail:
      "Spring Cloud Gateway handles browser CORS preflight checks, forwards Authorization JWT headers, and routes each request path to its target k3s ClusterIP service.",
  },
  {
    step: "4. Microservice Communication",
    flow: "ClusterIP DNS (10.43.x.x) · User / Job / Matching / Broker / Notification",
    detail:
      "Domain services run across ports :9001–:9005. Job Service triggers Matching (:9003) and Notification (:9005); Broker (:9004) coordinates proxy placements with Job (:9002); User (:9001) emits audit events.",
  },
  {
    step: "5. Database Persistence",
    flow: "5 Microservices → Connection Pool → Amazon RDS PostgreSQL (Private Subnet)",
    detail:
      "All domain microservices persist relational state to managed Amazon RDS PostgreSQL inside a private VPC subnet, enforcing foreign-key constraints and transaction isolation.",
  },
  {
    step: "6. Automated Deployment Pipeline",
    flow: "GitHub (main) → CodePipeline → CodeBuild (buildspec.yml) → ECR → k3s",
    detail:
      "Pushes to main trigger CodePipeline via GitHub webhook. CodeBuild runs Maven tests and Docker builds, pushes images to Amazon ECR, and rolls out updates across the k3s cluster.",
  },
];

const CHALLENGES = [
  {
    title: "Gateway CORS Preflight & Downstream JWT Propagation",
    problem:
      "Requests from the Vercel-hosted React SPA failed preflight OPTIONS checks and lost Authorization headers across microservice hops.",
    solution:
      "Centralized CORS rules and Authorization JWT header forwarding inside Spring Cloud Gateway (:9000) so downstream ClusterIP services verify caller identity consistently.",
    takeaway:
      "Handling cross-origin policy and auth propagation once at the gateway eliminates duplicated security configuration across services.",
  },
  {
    title: "Separating Stateful Database Storage from Ephemeral k3s Pods",
    problem:
      "Keeping relational state inside ephemeral container lifecycles risked data loss during pod restarts and automated rollouts.",
    solution:
      "Integrated managed Amazon RDS PostgreSQL inside an isolated AWS VPC private subnet with connection pooling and relational foreign-key constraints.",
    takeaway:
      "Externalizing relational persistence into a private subnet keeps Kubernetes deployments stateless and safe to restart.",
  },
  {
    title: "Coordinating Multi-Service Releases & Verifying Under Concurrency",
    problem:
      "Manual Maven builds and SSH deployments across six microservices were error-prone and left API throughput unmeasured.",
    solution:
      "Automated Maven tests, Docker builds, and ECR pushes using AWS CodePipeline and CodeBuild (buildspec.yml), followed by mixed-workload k6 load testing at 100 peak VUs.",
    takeaway:
      "Reproducible build specs paired with automated load checks expose gateway routing and pool bottlenecks before release.",
  },
];

const SCREENSHOT_SLOTS = [
  {
    title: "Application Interface",
    expected: "React SPA on Vercel (job marketplace, worker/employer/broker flows)",
    suggestedPath: "/evidence/lanka-microjob-ui.png",
  },
  {
    title: "Kubernetes Workloads",
    expected: "EC2 terminal showing kubectl get pods & kubectl get svc on self-managed k3s",
    suggestedPath: "/evidence/lanka-microjob-k3s-pods.png",
  },
  {
    title: "CI/CD Pipeline",
    expected: "AWS CodePipeline / CodeBuild execution log showing Source, Build & Deploy stages",
    suggestedPath: "/evidence/lanka-microjob-codepipeline.png",
  },
  {
    title: "AWS Infrastructure",
    expected: "EC2 instance, Elastic IP, Amazon ECR repositories, and RDS private subnet config",
    suggestedPath: "/evidence/lanka-microjob-aws-infra.png",
  },
  {
    title: "k6 Testing Results",
    expected: "k6 CLI summary report showing 100 VUs, 48,210 checks, 0% failures & p95 latency",
    suggestedPath: "/evidence/lanka-microjob-k6-results.png",
  },
  {
    title: "Monitoring Dashboards (If Available)",
    expected: "CloudWatch / EC2 resource utilization or cluster metrics captured during load testing",
    suggestedPath: "/evidence/lanka-microjob-monitoring.png",
  },
];

const PRACTICAL_LEARNINGS = [
  {
    topic: "Microservice Communication",
    detail:
      "Keeping inter-service calls behind internal ClusterIP DNS names (:9001–:9005) while exposing only the API Gateway via NodePort simplifies service boundaries and reduces attack surface.",
  },
  {
    topic: "Kubernetes Deployment (Self-Managed k3s)",
    detail:
      "Running lightweight self-managed k3s on a single EC2 host provides real Kubernetes pod/service scheduling and rolling updates without EKS control-plane overhead.",
  },
  {
    topic: "Database Persistence",
    detail:
      "Isolating Amazon RDS PostgreSQL in a private VPC subnet and sizing microservice connection pools properly prevents database exhaustion under concurrent traffic.",
  },
  {
    topic: "CI/CD Automation",
    detail:
      "Standardizing Maven tests and Docker image pushes inside buildspec.yml makes CodePipeline → CodeBuild → Amazon ECR rollouts repeatable across all services.",
  },
  {
    topic: "API Gateway Configuration",
    detail:
      "Managing CORS preflight responses and JWT header forwarding centrally at Spring Cloud Gateway (:9000) keeps Vercel frontend integration predictable.",
  },
  {
    topic: "Performance Testing",
    detail:
      "Simulating mixed read/write API flows with k6 (100 peak VUs) gives concrete latency evidence (~480 ms p95) while underscoring the limits of single-node test environments.",
  },
];

function FeatureIcon({ type }) {
  switch (type) {
    case "gateway":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="8" rx="2" />
          <rect x="2" y="14" width="20" height="8" rx="2" />
          <line x1="6" y1="6" x2="6.01" y2="6" />
          <line x1="6" y1="18" x2="6.01" y2="18" />
        </svg>
      );
    case "db":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
          <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
        </svg>
      );
    case "perf":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      );
    case "cicd":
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

export default function LankaMicroJobDetail({
  onBackToProjects,
  onNavigateCaseStudy,
  onOpenArchitecture,
}) {
  const { triggerTapHaptic } = useHaptics();
  const [activeSection, setActiveSection] = useState("overview");

  const project = PROJECTS.find((p) => p.slug === "lanka-microjob");
  const nextProject = PROJECTS.find((p) => p.slug === "cloudops-platform");

  useEffect(() => {
    const sections = TOC_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (sections.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-25% 0px -65% 0px" }
    );

    sections.forEach((sec) => obs.observe(sec));
    return () => obs.disconnect();
  }, []);

  if (!project) return null;

  const jumpToSection = (id) => {
    triggerTapHaptic();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className={styles.section} aria-labelledby="lanka-hero-title">
      <div className="section-inner">
        {/* Top Back Navigation */}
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
            ← Back to Projects
          </a>

          <span className={styles.breadcrumbText}>
            Projects / {project.number} · {project.title}
          </span>
        </div>

        {/* 1. COMPACT PROJECT HERO */}
        <header className={styles.heroCard}>
          <div className={styles.heroBadgeRow}>
            <span className={styles.numBadge}>Project 01</span>
            <span className={styles.catBadge}>Distributed Systems &amp; Cloud</span>
            <span className={styles.teamBadge}>Three-Member Team Project</span>
            <span className={styles.statusBadge}>Deployed on AWS EC2 (Self-Managed k3s)</span>
          </div>

          <h1 id="lanka-hero-title" className={styles.heroTitle}>
            {project.title}
          </h1>
          <p className={styles.heroRoleLine}>
            <strong>My Individual Role:</strong> Docker containerization, self-managed k3s deployment on AWS EC2, AWS CodePipeline &amp; CodeBuild CI/CD with Amazon ECR, Amazon RDS PostgreSQL VPC integration, Spring Cloud Gateway CORS/JWT routing, k6 load testing, plus assigned Spring Boot &amp; React modules.
          </p>

          <div className={styles.heroTagsRow}>
            {project.tags.map((tag) => (
              <span key={tag} className={styles.heroTag}>
                {tag}
              </span>
            ))}
          </div>

          <div className={styles.heroActions}>
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.primaryBtn}
                onClick={triggerTapHaptic}
              >
                Visit Live Demo ↗
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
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
                className={styles.secondaryBtn}
                onClick={triggerTapHaptic}
              >
                Documentation / Article ↗
              </a>
            )}
            <button
              type="button"
              className={styles.ghostBtn}
              onClick={() => {
                triggerTapHaptic();
                onOpenArchitecture?.("lanka-microjob");
              }}
            >
              Fullscreen Architecture ⤢
            </button>
          </div>
        </header>

        {/* 12. COMPACT STICKY TABLE OF CONTENTS */}
        <nav className={styles.tocBar} aria-label="Project sections">
          {TOC_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`${styles.tocBtn} ${activeSection === item.id ? styles.tocBtnActive : ""}`}
              onClick={() => jumpToSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* 2. PROJECT OVERVIEW & CONTRIBUTIONS + 3. ARCHITECTURE SNAPSHOT */}
        <section id="overview" className={styles.sectionBlock}>
          <div className={styles.overviewGrid}>
            <div className={styles.overviewMain}>
              <h2 className={styles.sectionHeading}>Project Overview &amp; Contributions</h2>

              <div className={styles.overviewCardsGrid}>
                <article className={styles.infoCard}>
                  <span className={styles.infoLabel}>Problem &amp; Objectives</span>
                  <p className={styles.infoText}>
                    {project.problemStatement} The system separates authentication, job postings, skill/district matching, broker placements, and audit notifications into independent Spring Boot microservices backed by managed relational storage.
                  </p>
                </article>

                <article className={styles.infoCard}>
                  <span className={styles.infoLabel}>Three-Member Team Scope</span>
                  <p className={styles.infoText}>
                    {project.teamContext?.teamScope}
                  </p>
                </article>

                <article className={`${styles.infoCard} ${styles.infoCardAccent}`}>
                  <span className={styles.infoLabel}>My Individual Responsibilities</span>
                  <p className={styles.infoText}>
                    {project.teamContext?.individualScope}
                  </p>
                  {project.teamContext?.placeholderNote && (
                    <p className={styles.placeholderBox}>
                      {project.teamContext.placeholderNote}
                    </p>
                  )}
                </article>

                <article className={styles.infoCard}>
                  <span className={styles.infoLabel}>Implementation Approach</span>
                  <p className={styles.infoText}>
                    Java and Spring Boot services are containerized with Docker, orchestrated on a single-node self-managed k3s cluster on Ubuntu EC2 (not Amazon EKS), fronted by Spring Cloud Gateway (:9000), persisted on Amazon RDS PostgreSQL in a private VPC subnet, and updated via AWS CodePipeline and CodeBuild.
                  </p>
                </article>
              </div>
            </div>

            {/* 3. COMPACT ARCHITECTURE SNAPSHOT */}
            <aside className={styles.snapshotCard} aria-label="Verified architecture snapshot">
              <div className={styles.snapshotHeader}>
                <span className={styles.snapshotEyebrow}>Architecture Snapshot</span>
                <span className={styles.snapshotTag}>Verified Evidence</span>
              </div>

              <div className={styles.snapshotGrid}>
                <div className={styles.snapMetric}>
                  <span className={styles.snapLabel}>Kubernetes Health</span>
                  <strong className={styles.snapValue}>8/8 Pods Running</strong>
                  <span className={styles.snapSub}>Self-managed k3s on EC2</span>
                </div>
                <div className={styles.snapMetric}>
                  <span className={styles.snapLabel}>Running Services</span>
                  <strong className={styles.snapValue}>6 Spring Boot</strong>
                  <span className={styles.snapSub}>Gateway (:9000) + 5 ClusterIP</span>
                </div>
                <div className={styles.snapMetric}>
                  <span className={styles.snapLabel}>Peak Virtual Users</span>
                  <strong className={styles.snapValue}>100 VUs</strong>
                  <span className={styles.snapSub}>k6 mixed API workload</span>
                </div>
                <div className={styles.snapMetric}>
                  <span className={styles.snapLabel}>Total Checked Reqs</span>
                  <strong className={styles.snapValue}>48,210</strong>
                  <span className={styles.snapSub}>Stress test sample run</span>
                </div>
                <div className={styles.snapMetric}>
                  <span className={styles.snapLabel}>HTTP Failure Rate</span>
                  <strong className={styles.snapValueOk}>0.00%</strong>
                  <span className={styles.snapSub}>0 failed HTTP checks</span>
                </div>
                <div className={styles.snapMetric}>
                  <span className={styles.snapLabel}>P95 Response Time</span>
                  <strong className={styles.snapValueCyan}>~480 ms</strong>
                  <span className={styles.snapSub}>Under 100 VU peak load</span>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* 4. INTERACTIVE SYSTEM ARCHITECTURE */}
        <section id="architecture" className={styles.sectionBlock}>
          <div className={styles.sectionHeaderRow}>
            <div>
              <h2 className={styles.sectionHeading}>Interactive System Architecture</h2>
              <p className={styles.sectionSub}>
                Filter by infrastructure layer or click any service, database, or CI/CD node to trace upstream callers, downstream targets, and configuration details.
              </p>
            </div>
          </div>

          <LankaInteractiveArchitecture
            onExpandArchitecture={() => onOpenArchitecture?.("lanka-microjob")}
          />
        </section>

        {/* 5. KEY FEATURES & ENGINEERING HIGHLIGHTS (6 Cards Preserved) */}
        <section id="features" className={styles.sectionBlock}>
          <h2 className={styles.sectionHeading}>Key Features &amp; Engineering Highlights</h2>
          <div className={styles.featuresGrid}>
            {project.keyFeatures?.map((feat) => (
              <article key={feat.title} className={styles.featureCard}>
                <div className={styles.featureIconBadge}>
                  <FeatureIcon type={feat.icon} />
                </div>
                <h3 className={styles.featureTitle}>{feat.title}</h3>
                <p className={styles.featureDesc}>{feat.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 6. COMPACT CATEGORIZED TECHNOLOGY STACK */}
        <section id="tech-stack" className={styles.sectionBlock}>
          <h2 className={styles.sectionHeading}>Technology Stack</h2>
          <div className={styles.stackGrid}>
            {CATEGORIZED_STACK.map((group) => (
              <div key={group.category} className={styles.stackCard}>
                <span className={styles.stackCategory}>{group.category}</span>
                <div className={styles.stackPills}>
                  {group.items.map((item) => (
                    <span key={item} className={styles.stackPill}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. IMPLEMENTATION & REQUEST FLOW */}
        <section id="request-flow" className={styles.sectionBlock}>
          <h2 className={styles.sectionHeading}>Implementation &amp; Request Flow</h2>

          <div className={styles.visualFlowBar} aria-label="End-to-end request flow">
            <span>React (Vercel)</span>
            <span className={styles.flowArrow} aria-hidden="true">→</span>
            <span>Elastic IP (:30900)</span>
            <span className={styles.flowArrow} aria-hidden="true">→</span>
            <span>Spring Cloud Gateway (:9000)</span>
            <span className={styles.flowArrow} aria-hidden="true">→</span>
            <span>ClusterIP Microservices (:9001–:9005)</span>
            <span className={styles.flowArrow} aria-hidden="true">→</span>
            <span>RDS PostgreSQL (Private Subnet)</span>
          </div>

          <div className={styles.flowStepsGrid}>
            {REQUEST_FLOW_STEPS.map((item) => (
              <article key={item.step} className={styles.flowStepCard}>
                <div className={styles.flowStepHead}>
                  <h3 className={styles.flowStepTitle}>{item.step}</h3>
                  <code className={styles.flowStepPath}>{item.flow}</code>
                </div>
                <p className={styles.flowStepDesc}>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 8. TESTING & PERFORMANCE RESULTS */}
        <section id="testing" className={styles.sectionBlock}>
          <h2 className={styles.sectionHeading}>Testing &amp; Performance Results</h2>

          <div className={styles.testingPanel}>
            <div className={styles.testingTopGrid}>
              <div>
                <span className={styles.infoLabel}>Load Testing Methodology</span>
                <p className={styles.infoText}>
                  Executed a mixed read/write API workload using Grafana k6 targeting the public AWS Elastic IP (<code>api-gateway:30900</code>). The script ramped up to 100 concurrent virtual users to validate API Gateway routing, Spring Boot service responsiveness, and Amazon RDS connection pooling together.
                </p>
              </div>
              <div className={styles.k6MetricsGrid}>
                <div className={styles.k6MetricCard}>
                  <span className={styles.snapLabel}>Peak Virtual Users</span>
                  <strong className={styles.snapValue}>100 VUs</strong>
                </div>
                <div className={styles.k6MetricCard}>
                  <span className={styles.snapLabel}>Total Checked Requests</span>
                  <strong className={styles.snapValue}>48,210</strong>
                </div>
                <div className={styles.k6MetricCard}>
                  <span className={styles.snapLabel}>HTTP Failure Rate</span>
                  <strong className={styles.snapValueOk}>0.00%</strong>
                </div>
                <div className={styles.k6MetricCard}>
                  <span className={styles.snapLabel}>P95 Latency</span>
                  <strong className={styles.snapValueCyan}>~480 ms</strong>
                </div>
              </div>
            </div>

            <div className={styles.testingNotesGrid}>
              <div className={styles.testingNoteCard}>
                <span className={styles.infoLabel}>What These Results Demonstrate</span>
                <p className={styles.infoText}>
                  Confirms that Spring Cloud Gateway, the backend microservices, and Amazon RDS PostgreSQL handled 100 concurrent simulated users without HTTP errors or gateway timeouts under the tested mixed workload.
                </p>
              </div>
              <div className={styles.testingNoteCard}>
                <span className={styles.infoLabel}>Scope &amp; Limitations</span>
                <p className={styles.infoText}>
                  Tests ran against a single-node self-managed k3s cluster on AWS EC2 rather than a multi-AZ autoscaling production fleet. Results reflect a synthetic mixed workload and do not measure multi-region latency, multi-hour soak endurance, or RDS failover recovery.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 9. CHALLENGES & SOLUTIONS */}
        <section id="challenges" className={styles.sectionBlock}>
          <h2 className={styles.sectionHeading}>Challenges &amp; Solutions</h2>
          <div className={styles.challengesStack}>
            {CHALLENGES.map((item) => (
              <article key={item.title} className={styles.challengeCard}>
                <h3 className={styles.challengeTitle}>{item.title}</h3>
                <p className={styles.challengeRow}>
                  <span className={styles.labelProblem}>Problem:</span> {item.problem}
                </p>
                <p className={styles.challengeRow}>
                  <span className={styles.labelSolution}>Solution:</span> {item.solution}
                </p>
                <p className={styles.challengeRow}>
                  <span className={styles.labelTakeaway}>Engineering Takeaway:</span> {item.takeaway}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 10. SCREENSHOTS & EVIDENCE */}
        <section id="screenshots" className={styles.sectionBlock}>
          <div className={styles.sectionHeaderRow}>
            <div>
              <h2 className={styles.sectionHeading}>Screenshots &amp; Project Evidence</h2>
              <p className={styles.sectionSub}>
                Dedicated slots for verified runtime screenshots and test artifacts. Placeholders are marked until real captures are added to <code>frontend/public/evidence/</code>.
              </p>
            </div>
          </div>

          <div className={styles.screenshotsGrid}>
            {SCREENSHOT_SLOTS.map((slot) => (
              <article key={slot.title} className={styles.screenshotPlaceholderCard}>
                <div className={styles.screenshotThumb}>
                  <span className={styles.placeholderBadge}>Evidence Placeholder</span>
                  <code className={styles.suggestedPath}>{slot.suggestedPath}</code>
                </div>
                <div className={styles.screenshotMeta}>
                  <h3 className={styles.screenshotTitle}>{slot.title}</h3>
                  <p className={styles.screenshotDesc}>{slot.expected}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 11. KEY LEARNINGS */}
        <section id="learnings" className={styles.sectionBlock}>
          <h2 className={styles.sectionHeading}>Key Learnings</h2>
          <div className={styles.learningsGrid}>
            {PRACTICAL_LEARNINGS.map((item) => (
              <article key={item.topic} className={styles.learningCard}>
                <span className={styles.learningTopic}>{item.topic}</span>
                <p className={styles.learningDetail}>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 12. FOOTER LINKS & PAGINATION */}
        <footer className={styles.pageFooter}>
          <div className={styles.footerActions}>
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.primaryBtn}
                onClick={triggerTapHaptic}
              >
                Visit Live Demo ↗
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
                onClick={triggerTapHaptic}
              >
                GitHub Repository ↗
              </a>
            )}
            <a
              href="/#projects"
              className={styles.secondaryBtn}
              onClick={(e) => {
                triggerTapHaptic();
                if (onBackToProjects) {
                  e.preventDefault();
                  onBackToProjects();
                }
              }}
            >
              ← Back to Projects
            </a>
          </div>

          {nextProject && (
            <div className={styles.paginationRow}>
              <div />
              <a
                href={nextProject.route}
                className={styles.nextProjectCard}
                onClick={(e) => {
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
                    onNavigateCaseStudy(nextProject.route);
                  }
                }}
              >
                <span className={styles.nextLabel}>Next Project →</span>
                <strong className={styles.nextTitle}>
                  {nextProject.number} · {nextProject.title}
                </strong>
              </a>
            </div>
          )}
        </footer>
      </div>
    </section>
  );
}
