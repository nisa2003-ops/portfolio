import { useState, useEffect } from "react";
import { PROJECTS } from "../../constants/data";
import { useHaptics } from "../../hooks/useHaptics";
import LankaInteractiveArchitecture from "./visuals/LankaInteractiveArchitecture";
import { EvidenceThumb, EvidenceLightbox } from "./EvidencePreview";
import styles from "./LankaMicroJobDetail.module.css";

const TOC_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture" },
  { id: "engineering", label: "Engineering" },
  { id: "testing", label: "Testing" },
  { id: "decisions", label: "Decisions" },
  { id: "learnings", label: "Learnings" },
];

const HERO_STACK = [
  "Java 21",
  "Spring Boot",
  "Spring Cloud Gateway",
  "Docker",
  "Kubernetes (k3s)",
  "AWS",
  "PostgreSQL",
  "CodePipeline · CodeBuild · CI",
];

const HIGHLIGHT_CARDS = [
  {
    icon: "arch",
    title: "1. Microservices Architecture",
    bullets: [
      "Five domain Spring Boot services + API Gateway",
      "Isolated domain controllers, DTOs & JPA repos",
      "Synchronous HTTP client service calls",
    ],
  },
  {
    icon: "gateway",
    title: "2. API Gateway",
    bullets: [
      "Centralized ingress via Spring Cloud Gateway (:9000)",
      "Path routing across /auth, /jobs, /matches, /brokers",
      "Unified CORS deduplication & JWT forwarding",
    ],
  },
  {
    icon: "k8s",
    title: "3. Kubernetes Deployment",
    bullets: [
      "Self-managed single-node k3s on Ubuntu EC2",
      "Deployment specs with /actuator/health probes",
      "ClusterIP internal DNS (:9001–:9005) & NodePort edge",
    ],
  },
  {
    icon: "aws",
    title: "4. AWS Infrastructure",
    bullets: [
      "Ubuntu EC2 host with static Elastic IP (32.236.121.127)",
      "Vercel React SPA connected via CORS & proxy rules",
      "Private container & relational cloud footprint",
    ],
  },
  {
    icon: "cicd",
    title: "5. Automated CI/CD",
    bullets: [
      "Multi-service Maven tests & Docker image builds",
      "Amazon ECR image registry in ap-southeast-2",
      "AWS CodePipeline / CodeBuild & deploy-k3s.sh rollout",
    ],
  },
  {
    icon: "db",
    title: "6. Persistent Database",
    bullets: [
      "PostgreSQL 16 via managed Amazon RDS",
      "In-cluster 1Gi PVC manifest fallback for portability",
      "Transactional relational persistence across restarts",
    ],
  },
];

const ENGINEERING_AREAS = [
  {
    id: "backend",
    code: "A",
    title: "Backend Engineering",
    summary:
      "Spring Boot 3.3.5 services on Java 21 exposing REST endpoints with Bean Validation, HS256 JWT role guards (ADMIN, EMPLOYER, WORKER, BROKER), and gateway path routing.",
    details: [
      "user-service (:9001) handles /auth/** registration approvals and issues signed HS256 JWTs carrying uid, role, and worker skills.",
      "job-service (:9002) serves /jobs/** and /applications/** enforcing atomic capacity decrements and owner checks (HTTP 403/409).",
      "matching-service (:9003) runs deterministic skill-coverage (90) + same-district (10) scoring for /matches/** without black-box ML latency.",
      "broker-service (:9004) manages /brokers/** offline worker rosters and 7.5% placement commission calculation.",
      "notification-service (:9005) serves /notifications/** protected by shared INTERNAL_SERVICE_TOKEN headers.",
    ],
  },
  {
    id: "distributed",
    code: "B",
    title: "Distributed Systems",
    summary:
      "Separated domain services resolved via k3s ClusterIP DNS, balancing clear service ownership with explicit synchronous dependency trade-offs.",
    details: [
      "Service discovery relies on Kubernetes ClusterIP DNS names (e.g., http://job-service:9002, http://notification-service:9005).",
      "broker-service calls job-service synchronously to verify eligibility and reserve slots before recording placements.",
      "user, job, and broker services emit lifecycle events synchronously to notification-service using simulated email/SMS logging.",
      "Known trade-off noted in repo: no asynchronous message broker (RabbitMQ/Kafka) or JWT revocation list yet.",
    ],
  },
  {
    id: "kubernetes",
    code: "C",
    title: "Kubernetes & Containerization",
    summary:
      "Multi-stage/Maven Docker images orchestrated across eight deployments on self-managed Ubuntu EC2 k3s with ConfigMap, Secrets, and readiness probes.",
    details: [
      "k8s/ manifests define six Spring Boot Deployments, nginx frontend, and optional postgres PVC alongside ClusterIP & NodePort services.",
      "api-gateway exposes NodePort 30900 and frontend nginx uses NodePort 30300, keeping backend ports unreachable externally.",
      "Java deployments define CPU/memory requests/limits plus /actuator/health liveness and readiness HTTP probes.",
    ],
  },
  {
    id: "database",
    code: "D",
    title: "Database Engineering",
    summary:
      "PostgreSQL 16 hosted on Amazon RDS (lanka_microjob) in ap-southeast-2, keeping cluster workloads stateless while preserving separate service tables.",
    details: [
      "k8s/configmap.yaml connects running services to managed Amazon RDS PostgreSQL (port 5432).",
      "While sharing one PostgreSQL database instance keeps university demo costs low, repositories and entities are cleanly isolated per microservice.",
      "Local Compose and k8s/postgres-deployment.yaml provide a named volume / 1Gi ReadWriteOnce PersistentVolumeClaim fallback.",
    ],
  },
  {
    id: "cloudcicd",
    code: "E",
    title: "Cloud & CI/CD Engineering",
    summary:
      "Automated build and deployment workflow compiling Java services, pushing tagged container images to Amazon ECR, and executing k3s rolling restarts.",
    details: [
      "AWS CodePipeline + CodeBuild + scripts/deploy-k3s.sh refresh ECR registry pull secrets and apply kubectl set image across all 7 workloads.",
      "deploy-k3s.sh waits for kubectl rollout status (600s/300s timeout) and lists running pods upon completion.",
      "Repository also documents Jenkinsfile (SonarQube analysis) and ci/github-actions.yml (6-service Maven matrix + manifest validation).",
    ],
  },
];

const TESTING_CATEGORIES = [
  {
    id: "api",
    title: "A. API & Contract Testing",
    summary: "Validated REST routing through Spring Cloud Gateway (:9000), CORS preflight deduping, and unified error payloads.",
    details: [
      "Structured JSON error shapes return HTTP 400 fieldErrors for Bean Validation and HTTP 403/409 for ownership or duplicate applications.",
      "Verified Gateway OpenAPI aggregation (/api-docs/<service>) alongside Vercel rewrite proxy routes.",
    ],
  },
  {
    id: "microservices",
    title: "B. Microservices & Unit Testing",
    summary: "Deterministic Maven JUnit 5, Mockito, MockMvc, and WebTestClient suites across all six Spring Boot services using H2.",
    details: [
      "user-service: JWT issuance/validation, registration/approval guards, and RBAC routes.",
      "job-service & broker-service: lifecycle transitions, atomic slot reservation, ownership 403 enforcement, and 7.5% commission calculation.",
      "matching-service & notification-service: deterministic score bounds (0–100), simulated provider behavior, and Gateway route config loading.",
    ],
  },
  {
    id: "k8s",
    title: "C. Kubernetes Deployment Testing",
    summary: "Confirmed 8/8 k3s pods Healthy/Running and /actuator/health liveness/readiness probe passing post-rollout.",
    details: [
      "Verified NodePort 30900 ingress routing and internal 10.43.x.x ClusterIP DNS resolution between gateway and services.",
      "Validated Automated rollout gates via kubectl rollout status checks in scripts/deploy-k3s.sh.",
    ],
  },
  {
    id: "database",
    title: "D. Database Connectivity & Persistence",
    summary: "Verified Amazon RDS PostgreSQL JDBC connectivity, Compose pg_isready healthchecks, and restart durability.",
    details: [
      "Confirmed application data persists across container restarts via external Amazon RDS PostgreSQL (or 1Gi PVC locally).",
    ],
  },
  {
    id: "perf",
    title: "E. Performance Testing (k6)",
    summary: "Mixed API workload executed with Grafana k6 against Elastic IP (:30900) up to 100 concurrent virtual users.",
    details: [
      "Peak Virtual Users: 100 VUs | Total HTTP Requests: 10,596 | HTTP Failure Rate: 0.00% | p95 Latency: ~437 ms.",
      "Caveat: Single-node EC2 k3s + RDS benchmark demonstrates API stability under simulated mixed traffic, not multi-AZ production capacity or endurance soak guarantees.",
    ],
  },
];

const CHALLENGES_DECISIONS = [
  {
    title: "1. Centralizing API Routing & Vercel-to-AWS CORS",
    challenge: "Vercel-hosted React requests failed preflight checks and risked duplicate Access-Control headers across downstream services.",
    solution: "Configured Spring Cloud Gateway globalcors patterns, DedupeResponseHeader filters, and Vercel API rewrite rules.",
    reasoning: "Handling cross-origin policy and Authorization forwarding at one edge gateway avoids duplicated security boilerplate across five Java services.",
    evidence: "Verified in api-gateway/src/main/resources/application.properties and k8s/configmap.yaml (CORS_ALLOWED_ORIGINS).",
  },
  {
    title: "2. Coordinating Synchronous Microservice Communication",
    challenge: "Broker proxy placements required live job validation, slot locking, and audit notifications without tight shared codebases.",
    solution: "Isolated domain APIs behind k3s ClusterIP DNS and wired synchronous RestClient calls (Broker → Job and Domain Services → Notification).",
    reasoning: "Synchronous HTTP REST over Kubernetes DNS minimized operational infrastructure (no Kafka cluster overhead) for a 3-person university deployment.",
    evidence: "Documented in README Architecture & broker-service/src/main/java/com/lanka/broker/client/JobServiceClient.java.",
  },
  {
    title: "3. Choosing Self-Managed k3s + RDS Over EKS",
    challenge: "Deploying six Java services on managed Amazon EKS would add ~$73+/month in control-plane charges on student budgets.",
    solution: "Ran lightweight self-managed k3s on a single Ubuntu EC2 host and externalized stateful storage to Amazon RDS PostgreSQL.",
    reasoning: "Preserves genuine Kubernetes Deployments, ClusterIP discovery, and rolling updates while keeping relational state outside ephemeral pods.",
    evidence: "k8s/*.yaml manifests, deploy-k3s.sh kubeconfig integration, and k8s/configmap.yaml RDS URL.",
  },
  {
    title: "4. Automating Multi-Service Container Builds & Rollouts",
    challenge: "Manually building six Maven JARs, Docker images, and restarting k3s workloads via SSH was slow and error-prone.",
    solution: "Automated container pushes to Amazon ECR and wrote scripts/deploy-k3s.sh to refresh ECR credentials and wait on rollout health.",
    reasoning: "Tying rollouts to kubectl rollout status guarantees unhealthy containers fail fast instead of serving broken traffic.",
    evidence: "scripts/deploy-k3s.sh, buildspec.yml deployment script, and ci/github-actions.yml matrix.",
  },
  {
    title: "5. Sustaining Response Latency Under 100 Concurrent VUs",
    challenge: "Concurrent gateway routing and RDS transactions needed verification against connection bottlenecks.",
    solution: "Executed k6 load tests targeting api-gateway:30900 ramping to 100 VUs across mixed read/write workflows.",
    reasoning: "Measured p95 latency (~437 ms) and 0% HTTP failures across 10,596 requests establish an empirical single-node baseline.",
    evidence: "Recorded k6 benchmark summary (100 peak VUs, 10,596 requests, 0% errors, ~437 ms p95).",
  },
];

const STACK_CATEGORIES = [
  { group: "Backend", items: ["Java 21", "Spring Boot 3.3.5", "Spring Security & JPA"] },
  { group: "API Management", items: ["Spring Cloud Gateway", "OpenAPI v3", "JWT (JJWT)"] },
  { group: "Frontend", items: ["React 18", "Vite", "Axios (Vercel)"] },
  { group: "Containers", items: ["Docker", "Docker Compose", "nginx"] },
  { group: "Orchestration", items: ["Kubernetes", "Self-Managed k3s"] },
  { group: "Cloud", items: ["AWS EC2", "Elastic IP", "Amazon ECR", "Amazon RDS"] },
  { group: "CI/CD", items: ["AWS CodePipeline", "CodeBuild", "GitHub Actions", "Jenkins"] },
  { group: "Database & Testing", items: ["PostgreSQL 16", "k6", "JUnit 5", "MockMvc"] },
];

const KEY_LEARNINGS = [
  {
    topic: "Microservice Boundaries & Gateway Pattern",
    detail: "Centralizing path routing, CORS header deduplication, and JWT forwarding at Spring Cloud Gateway keeps downstream ClusterIP services focused on business rules.",
  },
  {
    topic: "Service Discovery & Synchronous Trade-offs",
    detail: "Kubernetes ClusterIP DNS cleanly connects Broker → Job → Notification calls, while highlighting where async message queues would help at higher scale.",
  },
  {
    topic: "Containerization & k3s Orchestration",
    detail: "Running six Spring Boot pods plus frontend on self-managed k3s demonstrated resource limits, readiness probes, and ECR image pull secrets first-hand.",
  },
  {
    topic: "Cloud Infrastructure & Stateful Persistence",
    detail: "Decoupling ephemeral k3s containers from managed Amazon RDS PostgreSQL keeps pod rollouts safe while reinforcing the importance of migration tooling beyond ddl-auto=update.",
  },
  {
    topic: "Load Testing & 3-Member Collaboration",
    detail: "Analyzing 10,596 k6 requests (~437 ms p95 at 100 VUs) alongside shared Git workflows and API contracts bridged backend code and real cloud operations.",
  },
];

const EVIDENCE_SLOTS = [
  { title: "React Marketplace UI", path: "/evidence/lanka-microjob-ui.png", note: "Worker, Employer & Broker views on Vercel" },
  { title: "k3s Workloads (kubectl get pods & svc)", path: "/evidence/lanka-microjob-k3s-pods.png", note: "8/8 Running pods plus NodePort 30900 & internal ClusterIP services on EC2 k3s" },
  { title: "AWS CodePipeline Execution", path: "/evidence/lanka-microjob-codepipeline.png", note: "Passing Source, AWS CodeBuild & Amazon EC2 deploy pipeline stages" },
  { title: "Amazon RDS PostgreSQL Instance", path: "/evidence/lanka-microjob-rds.png", note: "Managed PostgreSQL db.t4g.micro instance (ap-southeast-2b) externalized from k3s" },
  { title: "k6 Mixed-Workload Load Test", path: "/evidence/lanka-microjob-k6-results.png", note: "100 VUs mixed endpoints run (20,972 checks, 0% errors, 480.27 ms p95; paired with 10,596 reqs / 437.06 ms in mixed-test-result1.txt)" },
];

function HighlightIcon({ type }) {
  switch (type) {
    case "gateway":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="2" y="2" width="20" height="8" rx="2" />
          <rect x="2" y="14" width="20" height="8" rx="2" />
        </svg>
      );
    case "db":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        </svg>
      );
    case "cicd":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </svg>
      );
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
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
  const [expandedEng, setExpandedEng] = useState({ backend: true });
  const [expandedTests, setExpandedTests] = useState({ perf: true });
  const [expandedDecisions, setExpandedDecisions] = useState({});
  const [showEvidenceDrawer, setShowEvidenceDrawer] = useState(true);
  const [lightboxItem, setLightboxItem] = useState(null);

  const project = PROJECTS.find((p) => p.slug === "lanka-microjob");
  const nextProject = PROJECTS.find((p) => p.slug === "cloudops-platform");

  useEffect(() => {
    const sections = TOC_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (sections.length === 0) return undefined;

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target?.id) {
          setActiveSection(visible.target.id);
        }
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

  const toggleMap = (setter, id) => {
    triggerTapHaptic();
    setter((prev) => ({ ...prev, [id]: !prev[id] }));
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
            ← Back to Portfolio
          </a>

          <span className={styles.breadcrumbText}>
            Projects / 01 · Lanka MicroJob
          </span>
        </div>

        {/* SECTION 1: COMPACT PROJECT HERO */}
        <header className={styles.heroCard}>
          <div className={styles.heroBadgeRow}>
            <span className={styles.numBadge}>Project 01</span>
            <span className={styles.catBadge}>Distributed Systems &amp; Cloud Engineering</span>
            <span className={styles.teamBadge}>University Team Project · 3 Members</span>
            <span className={styles.statusBadge}>Deployed on Vercel + AWS EC2 (k3s)</span>
          </div>

          <h1 id="lanka-hero-title" className={styles.heroTitle}>
            Lanka MicroJob
          </h1>

          <p className={styles.heroLead}>
            A distributed microservices-based job marketplace connecting local workers, employers and field brokers across Sri Lanka, built using Spring Boot, Kubernetes and AWS.
          </p>

          <p className={styles.heroRoleLine}>
            <strong>My Individual Role:</strong> Owned the AWS cloud infrastructure, self-managed Kubernetes (k3s) cluster deployment on EC2, CI/CD release pipelines (`buildspec.yml`, `deploy-k3s.sh`, Amazon ECR), RDS PostgreSQL integration, Vercel proxy/Gateway CORS setup, and k6 load-testing pipelines within the three-member team.
          </p>

          <div className={styles.heroTagsRow}>
            {HERO_STACK.map((tag) => (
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
                Live Application ↗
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

        {/* Compact Section Navigator */}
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

        {/* SECTION 2: OVERVIEW & ENGINEERING HIGHLIGHTS */}
        <section id="overview" className={styles.sectionBlock}>
          <div className={styles.sectionHeadBlock}>
            <span className={styles.eyebrow}>01 · Problem, Role &amp; Core Value</span>
            <h2 className={styles.sectionHeading}>Overview &amp; Engineering Highlights</h2>
          </div>

          {/* Problem & Actors */}
          <div className={styles.contextPanel}>
            <div className={styles.problemCol}>
              <span className={styles.infoLabel}>Problem &amp; Domain Workflow</span>
              <p className={styles.infoText}>
                Informal short-term and daily-wage work in Sri Lanka relies heavily on word of mouth, locking out offline laborers and making employer hiring uncoordinated. Lanka MicroJob unifies direct digital hiring with broker-assisted placements behind an administrator-moderated marketplace.
              </p>
            </div>
            <div className={styles.actorsGrid}>
              <div className={styles.actorPill}>
                <strong>Employers</strong>
                <span>Publish jobs, review applicants, rate placements, and track lifecycle states.</span>
              </div>
              <div className={styles.actorPill}>
                <strong>Workers</strong>
                <span>Receive rule-based skill/district matches and manage applications.</span>
              </div>
              <div className={styles.actorPill}>
                <strong>Field Brokers</strong>
                <span>Onboard offline workers, reserve eligible slots, and record 7.5% commissions.</span>
              </div>
            </div>
          </div>

          {/* Dedicated "My Contributions" Card */}
          <div className={styles.contributionsCard}>
            <div className={styles.contribHeader}>
              <h3>My Contributions (3-Member Team Separation)</h3>
              <span className={styles.contribBadge}>Verified via Git &amp; Infra Scripts</span>
            </div>
            <div className={styles.contribCols}>
              <div className={`${styles.contribCol} ${styles.contribMine}`}>
                <span className={styles.infoLabel}>My Individual Work</span>
                <ul>
                  <li>Deployed and managed the Kubernetes (k3s) cluster and YAML manifests on AWS EC2 (`32.236.121.127`)</li>
                  <li>Provisioned AWS cloud infrastructure (EC2, Elastic IP, Amazon ECR, Amazon RDS PostgreSQL connectivity)</li>
                  <li>Built and automated CI/CD release pipelines (`buildspec.yml`, `scripts/deploy-k3s.sh`, ECR rollout scripts)</li>
                  <li>Configured Vercel API proxy rewrites, Gateway CORS origins, and executed k6 load-testing pipelines (`100` VUs, `10,596` requests, `~437 ms` p95)</li>
                </ul>
              </div>
              <div className={styles.contribCol}>
                <span className={styles.infoLabel}>Three-Member Team Scope</span>
                <ul>
                  <li>Built six Spring Boot 3.3.5 services (`user`, `job`, `matching`, `broker`, `notification`, `api-gateway`)</li>
                  <li>Implemented React 18 Vite UI flows for Worker, Employer, Broker, and Admin dashboards</li>
                  <li>Wrote deterministic JUnit 5, MockMvc, and WebTestClient suites across Maven modules</li>
                </ul>
              </div>
              <div className={styles.contribCol}>
                <span className={styles.infoLabel}>Shared Architectural Decisions</span>
                <ul>
                  <li>Centralized external traffic at Spring Cloud Gateway (`:9000`) over internal ClusterIP DNS</li>
                  <li>Isolated domain tables within PostgreSQL while using synchronous `RestClient` service calls</li>
                  <li>Chose lightweight single-node k3s + RDS instead of EKS to fit university AWS budget</li>
                </ul>
              </div>
            </div>
          </div>

          {/* 6 Compact Highlight Cards */}
          <div className={styles.featuresGrid}>
            {HIGHLIGHT_CARDS.map((card) => (
              <article key={card.title} className={styles.featureCard}>
                <div className={styles.featureCardHead}>
                  <div className={styles.featureIconBadge}>
                    <HighlightIcon type={card.icon} />
                  </div>
                  <h3 className={styles.featureTitle}>{card.title}</h3>
                </div>
                <ul className={styles.compactBulletList}>
                  {card.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 3: INTERACTIVE ARCHITECTURE */}
        <section id="architecture" className={styles.sectionBlock}>
          <div className={styles.sectionHeaderRow}>
            <div>
              <span className={styles.eyebrow}>02 · Interactive Explorer</span>
              <h2 className={styles.sectionHeading}>Interactive System Architecture</h2>
              <p className={styles.sectionSub}>
                Switch across Application Architecture, Kubernetes &amp; AWS Infrastructure, and CI/CD Pipeline. Select any component node to inspect ports, routes, and upstream/downstream dependencies.
              </p>
            </div>
          </div>

          <LankaInteractiveArchitecture
            onExpandArchitecture={() => onOpenArchitecture?.("lanka-microjob")}
          />
        </section>

        {/* SECTION 4: ENGINEERING & IMPLEMENTATION */}
        <section id="engineering" className={styles.sectionBlock}>
          <div className={styles.sectionHeadBlock}>
            <span className={styles.eyebrow}>03 · Technical Deep Dive</span>
            <h2 className={styles.sectionHeading}>Engineering &amp; Implementation</h2>
            <p className={styles.sectionSub}>
              Core implementation areas summarized concisely - expand any module to inspect routes, probes, and deployment mechanics.
            </p>
          </div>

          <div className={styles.expandStack}>
            {ENGINEERING_AREAS.map((area) => {
              const isOpen = !!expandedEng[area.id];
              return (
                <article key={area.id} className={styles.expandCard}>
                  <button
                    type="button"
                    className={styles.expandTrigger}
                    aria-expanded={isOpen}
                    onClick={() => toggleMap(setExpandedEng, area.id)}
                  >
                    <div className={styles.expandLeft}>
                      <span className={styles.codeBadge}>{area.code}</span>
                      <div>
                        <h3 className={styles.expandTitle}>{area.title}</h3>
                        <p className={styles.expandSummary}>{area.summary}</p>
                      </div>
                    </div>
                    <span className={styles.expandAction}>{isOpen ? "Hide Details −" : "Inspect Details +"}</span>
                  </button>
                  {isOpen && (
                    <ul className={styles.expandBodyList}>
                      {area.details.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION 5: TESTING & PERFORMANCE VALIDATION */}
        <section id="testing" className={styles.sectionBlock}>
          <div className={styles.sectionHeadBlock}>
            <span className={styles.eyebrow}>04 · Quality &amp; Benchmark Evidence</span>
            <h2 className={styles.sectionHeading}>Testing &amp; Performance Validation</h2>
          </div>

          <div className={styles.testingPanel}>
            <div className={styles.k6MetricsGrid}>
              <div className={styles.k6MetricCard}>
                <span className={styles.snapLabel}>Peak Virtual Users</span>
                <strong className={styles.snapValue}>100 VUs</strong>
              </div>
              <div className={styles.k6MetricCard}>
                <span className={styles.snapLabel}>Total HTTP Requests</span>
                <strong className={styles.snapValue}>10,596</strong>
              </div>
              <div className={styles.k6MetricCard}>
                <span className={styles.snapLabel}>HTTP Failures</span>
                <strong className={styles.snapValueOk}>0%</strong>
              </div>
              <div className={styles.k6MetricCard}>
                <span className={styles.snapLabel}>p95 Response Time</span>
                <strong className={styles.snapValueCyan}>~437 ms</strong>
              </div>
            </div>

            <div className={styles.testingNotesGrid}>
              <div className={styles.testingNoteCard}>
                <span className={styles.infoLabel}>Load Test Purpose</span>
                <p className={styles.infoText}>
                  Mixed read/write Grafana k6 traffic targeted <code>api-gateway:30900</code> up to 100 concurrent virtual users to verify Spring Cloud Gateway routing, downstream ClusterIP communication, and RDS connection pooling together.
                </p>
              </div>
              <div className={styles.testingNoteCard}>
                <span className={styles.infoLabel}>Verification Boundaries</span>
                <p className={styles.infoText}>
                  0% HTTP failure across 10,596 requests confirms single-node EC2 k3s + RDS API stability under simulated test concurrency - it does not substitute for multi-AZ failover testing or high-scale production capacity certification.
                </p>
              </div>
            </div>
          </div>

          <div className={styles.expandStack}>
            {TESTING_CATEGORIES.map((cat) => {
              const isOpen = !!expandedTests[cat.id];
              return (
                <article key={cat.id} className={styles.expandCard}>
                  <button
                    type="button"
                    className={styles.expandTrigger}
                    aria-expanded={isOpen}
                    onClick={() => toggleMap(setExpandedTests, cat.id)}
                  >
                    <div className={styles.expandLeft}>
                      <div>
                        <h3 className={styles.expandTitle}>{cat.title}</h3>
                        <p className={styles.expandSummary}>{cat.summary}</p>
                      </div>
                    </div>
                    <span className={styles.expandAction}>{isOpen ? "Hide −" : "Expand +"}</span>
                  </button>
                  {isOpen && (
                    <ul className={styles.expandBodyList}>
                      {cat.details.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>

          {/* Compact Collapsible Runtime Evidence Slots */}
          <div className={styles.evidenceDrawerWrap}>
            <button
              type="button"
              className={styles.evidenceDrawerBtn}
              aria-expanded={showEvidenceDrawer}
              onClick={() => {
                triggerTapHaptic();
                setShowEvidenceDrawer((v) => !v);
              }}
            >
              <span>Verified Runtime Screenshots &amp; Evidence (5 Captures)</span>
              <span>{showEvidenceDrawer ? "Hide Evidence −" : "View 5 Screenshots +"}</span>
            </button>
            {showEvidenceDrawer && (
              <div className={styles.screenshotsGrid}>
                {EVIDENCE_SLOTS.map((slot) => (
                  <button
                    key={slot.title}
                    type="button"
                    className={styles.screenshotPlaceholderCard}
                    style={{ textAlign: "left", cursor: "pointer", padding: 0 }}
                    onClick={() => {
                      triggerTapHaptic();
                      setLightboxItem({
                        title: slot.title,
                        src: slot.path,
                        detail: slot.note,
                      });
                    }}
                  >
                    <EvidenceThumb src={slot.path} alt={slot.title} pathLabel={slot.path} />
                    <div className={styles.screenshotMeta}>
                      <h4 className={styles.screenshotTitle}>{slot.title}</h4>
                      <p className={styles.screenshotDesc}>{slot.note}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SECTION 6: CHALLENGES & ENGINEERING DECISIONS */}
        <section id="decisions" className={styles.sectionBlock}>
          <div className={styles.sectionHeadBlock}>
            <span className={styles.eyebrow}>05 · Trade-offs &amp; Problem Solving</span>
            <h2 className={styles.sectionHeading}>Challenges &amp; Engineering Decisions</h2>
          </div>

          <div className={styles.challengesStack}>
            {CHALLENGES_DECISIONS.map((item) => {
              const isOpen = !!expandedDecisions[item.title];
              return (
                <article key={item.title} className={styles.challengeCard}>
                  <div className={styles.challengeHeadRow}>
                    <h3 className={styles.challengeTitle}>{item.title}</h3>
                    <button
                      type="button"
                      className={styles.expandAction}
                      aria-expanded={isOpen}
                      onClick={() => toggleMap(setExpandedDecisions, item.title)}
                    >
                      {isOpen ? "Hide Context −" : "Reasoning & Evidence +"}
                    </button>
                  </div>
                  <p className={styles.challengeRow}>
                    <span className={styles.labelProblem}>Challenge:</span> {item.challenge}
                  </p>
                  <p className={styles.challengeRow}>
                    <span className={styles.labelSolution}>Solution:</span> {item.solution}
                  </p>
                  {isOpen && (
                    <div className={styles.decisionExtra}>
                      <p className={styles.challengeRow}>
                        <span className={styles.labelReasoning}>Technical Reasoning:</span> {item.reasoning}
                      </p>
                      <p className={styles.challengeRow}>
                        <span className={styles.labelTakeaway}>Evidence:</span> {item.evidence}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION 7: TECHNOLOGIES & KEY LEARNINGS */}
        <section id="learnings" className={styles.sectionBlock}>
          <div className={styles.sectionHeadBlock}>
            <span className={styles.eyebrow}>06 · Stack &amp; Takeaways</span>
            <h2 className={styles.sectionHeading}>Technologies &amp; Key Learnings</h2>
          </div>

          <div className={styles.stackGrid}>
            {STACK_CATEGORIES.map((cat) => (
              <div key={cat.group} className={styles.stackCard}>
                <span className={styles.stackCategory}>{cat.group}</span>
                <div className={styles.stackPills}>
                  {cat.items.map((item) => (
                    <span key={item} className={styles.stackPill}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.learningsGrid}>
            {KEY_LEARNINGS.map((item) => (
              <article key={item.topic} className={styles.learningCard}>
                <span className={styles.learningTopic}>{item.topic}</span>
                <p className={styles.learningDetail}>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* PROJECT NAVIGATION */}
        <footer className={styles.pageFooter}>
          <div className={styles.paginationRow}>
            <a
              href="/#projects"
              className={styles.prevProjectCard}
              onClick={(e) => {
                triggerTapHaptic();
                if (onBackToProjects) {
                  e.preventDefault();
                  onBackToProjects();
                }
              }}
            >
              <span className={styles.nextLabel}>← Previous</span>
              <strong className={styles.nextTitle}>Portfolio / Projects</strong>
            </a>

            {nextProject && (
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
                  02 · {nextProject.title}
                </strong>
              </a>
            )}
          </div>
        </footer>
      </div>

      <EvidenceLightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </section>
  );
}
