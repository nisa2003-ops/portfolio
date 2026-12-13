import { useState, useEffect } from "react";
import { PROJECTS } from "../../constants/data";
import { useHaptics } from "../../hooks/useHaptics";
import CloudOpsInteractiveArchitecture from "./visuals/CloudOpsInteractiveArchitecture";
import { CLOUDOPS_PIPELINE_STAGES } from "./visuals/cloudopsSpecs";
import { EvidenceThumb, EvidenceLightbox } from "./EvidencePreview";
import styles from "./CloudOpsPlatformDetail.module.css";

const TOC_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture" },
  { id: "engineering", label: "Engineering" },
  { id: "testing", label: "Testing" },
  { id: "decisions", label: "Decisions" },
  { id: "learnings", label: "Learnings" },
];

const HERO_STACK = [
  "AWS",
  "Terraform",
  "Docker",
  "GitHub Actions",
  "Amazon ECR",
  "Prometheus",
  "Grafana",
  "Trivy",
];

const SNAPSHOT_GROUPS = [
  {
    group: "INFRASTRUCTURE",
    items: [
      { label: "Network Topology", value: "VPC 10.0.0.0/16 · Public 10.0.1.0/24" },
      { label: "Compute Spec", value: "EC2 t3.micro · Amazon Linux 2023" },
      { label: "NAT Gateway", value: "Omitted (Zero-NAT Dev)" },
      { label: "Registry & IaC", value: "ECR cloudops-dev-app · Terraform >=1.5" },
    ],
  },
  {
    group: "SECURITY",
    items: [
      { label: "CI/CD Auth", value: "GitHub OIDC (No Static Keys)" },
      { label: "SSH Access (22)", value: "Closed · AWS SSM Managed" },
      { label: "Container User", value: "Non-Root cloudops (UID 10001)" },
      { label: "CVE Scanning", value: "Trivy CRITICAL/HIGH (Advisory)" },
    ],
  },
  {
    group: "OBSERVABILITY",
    items: [
      { label: "Health Probes", value: "/health (200) · /ready (200 / 503)" },
      { label: "RED Metrics", value: "/metrics (Excludes Scrape Hits)" },
      { label: "Alert Rules", value: "3 Prometheus Rules (for: 30s)" },
      { label: "Dashboards", value: "Grafana v11.2.0 (5 Panels)" },
    ],
  },
];

const KEY_FEATURES = [
  {
    title: "1. Modular Terraform IaC",
    summary: "Composes VPC, security groups, IAM, ECR, and EC2 with S3 + DynamoDB state bootstrap.",
    note: "Repo note: terraform/modules/*/main.tf currently hold bootstrap templates and need HCL population before live apply.",
  },
  {
    title: "2. Zero-NAT Dev VPC & EC2",
    summary: "Places EC2 in public subnet 10.0.1.0/24 with an Internet Gateway, avoiding NAT Gateway fees.",
    note: "Trade-off: Host sits in a public subnet secured by Security Groups rather than private-subnet isolation.",
  },
  {
    title: "3. Keyless GitHub OIDC Auth",
    summary: "Exchanges GitHub OIDC tokens via AssumeRoleWithWebIdentity for temporary STS credentials.",
    note: "Zero static AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY secrets in repository settings.",
  },
  {
    title: "4. Non-Root Docker & Trivy",
    summary: "Two-stage python:3.11-slim build executes as cloudops (UID 10001) with stdlib HEALTHCHECK.",
    note: "Scanned via Trivy in ci.yml with CRITICAL/HIGH reporting before ECR push.",
  },
  {
    title: "5. SSM Deploy & Auto-Rollback",
    summary: "Deploys commit-SHA ECR images via AWS SSM Run Command and validates /health.",
    note: "Reverts to :previous tag on health check failure (assumes :previous image exists in ECR).",
  },
  {
    title: "6. Prometheus & Grafana RED",
    summary: "Middleware records request rate, errors, and latency percentiles while filtering /metrics.",
    note: "Pre-provisioned 5-panel Grafana dashboard & 3 alert rules tested via /chaos/* endpoints.",
  },
];

const HARDENING_CONTROLS = [
  {
    id: "iam",
    code: "A",
    title: "Identity & Access Management (OIDC + IAM Roles)",
    summary: "Short-lived STS federation replaces static CI keys; EC2 assumes instance profile for ECR and SSM.",
    risk: "Long-lived IAM access keys stored in GitHub Secrets widen blast radius if leaked or unrotated.",
    control: "cd.yml requests id-token: write via aws-actions/configure-aws-credentials@v4. SECURITY_AND_IAM.md defines EC2 instance profile permissions (AmazonSSMManagedInstanceCore + AmazonEC2ContainerRegistryReadOnly).",
    details: [
      "Exact least-privilege IAM policy JSON cannot yet be verified until terraform/modules/iam/main.tf HCL is populated.",
      "cd.yml configures continue-on-error: true on OIDC/ECR steps when AWS secrets/role ARNs are unbound.",
    ],
  },
  {
    id: "ssm",
    code: "B",
    title: "Zero-SSH Remote Administration (AWS SSM)",
    summary: "Port 22 SSH is omitted completely; all host management and CI deployments run over AWS Systems Manager.",
    risk: "Publicly open SSH (port 22) exposes cloud hosts to brute-force traffic and unlogged shell access.",
    control: "Security Groups omit TCP 22 ingress; administrative shells use SSM Session Manager and automated rollouts invoke aws ssm send-command (AWS-RunShellScript) over outbound TLS.",
    details: [
      "All SSM execution is authenticated through IAM and auditable via AWS CloudTrail / SSM command history.",
    ],
  },
  {
    id: "container",
    code: "C",
    title: "Container Hardening & Trivy Vulnerability Scanning",
    summary: "Two-stage slim runtime drops compilers, enforces non-root UID 10001, and checks CVEs in CI.",
    risk: "Shipping build toolchains or running processes as UID 0 escalates container compromise severity.",
    control: "Dockerfile creates group/user cloudops (UID 10001), embeds a Python stdlib HEALTHCHECK on :8000/health, and ci.yml runs aquasecurity/trivy-action@master on CRITICAL/HIGH OS & library CVEs.",
    details: [
      "Trivy currently runs with exit-code: \"0\" (advisory tabular reporting) and ignore-unfixed: true; setting exit-code: \"1\" would turn it into a hard merge blocker.",
    ],
  },
  {
    id: "network",
    code: "D",
    title: "VPC Network & Security Group Boundaries",
    summary: "Single-subnet VPC restricts ingress via allowed_ingress_cidrs while exposing port 8000 transparently.",
    risk: "Unrestricted ports expose internal daemons; public-subnet hosts receive direct internet traffic.",
    control: "VPC (10.0.0.0/16) and public subnet (10.0.1.0/24) configure ingress through var.allowed_ingress_cidrs (configurable to /32; defaults to 0.0.0.0/0 in example tfvars).",
    details: [
      "Production workloads should isolate compute in private subnets behind an HTTPS Application Load Balancer (ACM TLS) and AWS WAF.",
    ],
  },
  {
    id: "deploy",
    code: "E",
    title: "Immutable Tagging & Health-Gated Rollback",
    summary: "Traceable commit-SHA container releases paired with automated /health verification after container start.",
    risk: "Mutable :latest tags or unverified restarts can leave broken code serving errors silently.",
    control: "ci.yml gates image scanning behind Flake8 + Pytest; cd.yml pulls :$GITHUB_SHA, waits 5s, probes curl -f http://localhost:8000/health, and attempts fallback to :previous on failure.",
    details: [
      "cd.yml assumes a pre-existing :previous ECR image tag when fallback triggers.",
    ],
  },
];

const TESTING_CATEGORIES = [
  {
    code: "A",
    title: "Infrastructure Testing",
    items: [
      {
        name: "Terraform Init (-backend=false) & Validate",
        status: "Passed",
        detail: "Verified locally in environments/dev (hashicorp/aws v5.100.0): `terraform init -backend=false` initialized ecr, ec2, security_groups, iam, and vpc modules and `terraform validate` returned Success.",
      },
      {
        name: "Live Terraform Apply & Module HCL Execution",
        status: "Not Tested",
        detail: "Remote AWS `terraform apply` requires populating terraform/modules/*/main.tf (which currently hold bootstrap template files on main).",
      },
    ],
  },
  {
    code: "B",
    title: "CI/CD Testing",
    items: [
      {
        name: "Flake8 Lint & Pytest Unit Suite (7 Tests)",
        status: "Passed",
        detail: "Command: `flake8 --max-line-length=120` & `pytest tests/test_main.py`. Validates /, /health, /ready, 503 readiness toggle, /metrics RED output, /chaos/error, and 404 tracking.",
      },
      {
        name: "Live GitHub Actions CD Run against AWS",
        status: "Not Tested",
        detail: "cd.yml defines OIDC, ECR push, and SSM deploy steps (with continue-on-error: true when secrets are unbound); live AWS execution evidence not yet attached.",
      },
    ],
  },
  {
    code: "C",
    title: "Container Security Testing",
    items: [
      {
        name: "Non-Root Runtime (UID 10001) & Healthcheck",
        status: "Passed",
        detail: "Verified in Dockerfile: creates USER cloudops (UID 10001) and configures 30s stdlib Python healthcheck without curl.",
      },
      {
        name: "Trivy CRITICAL/HIGH Image Scan",
        status: "Passed",
        detail: "Configured in ci.yml (container-security-scan job) via aquasecurity/trivy-action@master with ignore-unfixed: true and exit-code: \"0\" (advisory mode).",
      },
    ],
  },
  {
    code: "D",
    title: "Deployment & Rollback Validation",
    items: [
      {
        name: "Health Check Probe Script",
        status: "Passed",
        detail: "Command: `python scripts/health_check.py`. Confirms HTTP 200 across /, /health, and /ready with response latency output.",
      },
      {
        name: "Live AWS SSM Deploy & :previous Rollback",
        status: "Not Tested",
        detail: "SSM fallback logic is scripted in cd.yml, pending live AWS EC2 rollback capture and explicit :previous tagging before stop/rm.",
      },
    ],
  },
  {
    code: "E",
    title: "Observability & Monitoring Verification",
    items: [
      {
        name: "Prometheus RED Scrape & Chaos Alert Drill",
        status: "Passed",
        detail: "Recorded in docs/incidents/INCIDENT_RUNBOOK_DRILL.md (INC-2026-001): tested /chaos/toggle-readiness (503) & /chaos/error bursts with scripts/simulate_traffic.py, firing HighHttpErrorRate in ~30s.",
      },
      {
        name: "Grafana Provisioned Dashboard (5 Panels)",
        status: "Passed",
        detail: "compose.yaml + monitoring/grafana/provisioning load Service Up, QPS, Status Breakdown, Latency Percentiles & 5xx %.",
      },
    ],
  },
  {
    code: "F",
    title: "Performance Testing",
    items: [
      {
        name: "k6 Load & Throughput Benchmarking",
        status: "Not Implemented",
        detail: "No k6 load-testing scripts exist in Cloudops-platform (scripts/simulate_traffic.py generates functional alert traffic only).",
      },
    ],
  },
];

const CHALLENGES = [
  {
    title: "1. Eliminating Static Credentials & Exposed SSH Ports",
    challenge:
      "Traditional CI/CD pipelines rely on long-lived IAM keys in GitHub Secrets and exposed TCP 22 SSH access, creating unnecessary credential-leak and brute-force surfaces.",
    solution:
      "Adopted GitHub Actions OIDC federation (id-token: write) for temporary STS credentials in cd.yml and closed SSH port 22 completely using AWS SSM Session Manager & Run Command.",
    details: [
      "Cost/Ops Reasoning: SSM operates over outbound TLS with full IAM authorization and CloudTrail logging without bastion hosts or SSH key rotation.",
      "Evidence: Verified in .github/workflows/cd.yml and docs/security/SECURITY_AND_IAM.md (module HCL pending final populate).",
      "Takeaway: Separating identity federation (OIDC) from host execution (SSM) eliminates static secrets across the delivery path.",
    ],
  },
  {
    title: "2. Zero-NAT Cost Optimization & Public-Subnet Trade-offs",
    challenge:
      "Provisioning a managed AWS NAT Gateway for private-subnet ECR and SSM egress incurs ~$32/month in baseline hourly charges for an individual learning lab.",
    solution:
      "Configured a single-AZ zero-NAT dev VPC (10.0.0.0/16, public subnet 10.0.1.0/24 + Internet Gateway) so t3.micro pulls ECR images and talks to SSM without NAT hourly fees.",
    details: [
      "Cost Reality: Documented estimate (~$32/mo NAT saved, PAY_PER_REQUEST DynamoDB lock, t3.micro compute) is not a claim of zero AWS spend - EC2 hours beyond free tier, EBS, ECR storage, and egress still bill normally.",
      "Security Limitation: Public-subnet placement trades private-subnet isolation and TLS termination. Production requires an HTTPS ALB (ACM), AWS WAF, Multi-AZ Auto Scaling, and private subnets with NAT or VPC Interface Endpoints.",
      "Evidence: terraform/environments/dev/variables.tf and docs/architecture/ARCHITECTURE.md.",
    ],
  },
  {
    title: "3. Preventing Polluted Telemetry & Silent Broken Rollouts",
    challenge:
      "Prometheus scraping GET /metrics every 5s skews application QPS counters, while naive restarts hide broken deployments if container startup alone counts as healthy.",
    solution:
      "Bypassed /metrics in FastAPI RED middleware, split liveness (/health) from readiness (/ready returning 503 when toggled unready), and gated cd.yml on /health with :previous fallback.",
    details: [
      "Evidence: app/main.py short-circuit middleware, 7 unit checks in tests/test_main.py, and alert rule drills in INCIDENT_RUNBOOK_DRILL.md.",
      "Takeaway: Clean metric boundaries plus separate liveness/readiness semantics prevent false positives and broken releases.",
    ],
  },
];

const EVIDENCE_SLOTS = [
  { title: "Terraform Init & Validate", file: "/evidence/cloudops-terraform-validate.png", detail: "Local environments/dev `terraform init -backend=false` (AWS provider v5.100.0) and `terraform validate` passing." },
  { title: "GitHub Actions CI Workflow (ci.yml)", file: "/evidence/cloudops-github-ci.png", detail: "Passing `Lint & Automated Tests` (13s) and `Docker Build & Trivy Vulnerability Scan` (45s) on push." },
  { title: "GitHub Actions CD Workflow (cd.yml)", file: "/evidence/cloudops-github-cd.png", detail: "Completed `Publish Image & Deploy to AWS` workflow trigger run (6s; live EC2 deploy requires AWS bindings)." },
  { title: "Pytest Automated API Suite (7/7)", file: "/evidence/cloudops-pytest.png", detail: "`pytest -v` passing all 7 FastAPI endpoint, probe (/health, /ready 503), /metrics RED, and chaos tests." },
  { title: "Docker Compose Stack Running", file: "/evidence/cloudops-docker-compose.png", detail: "`docker compose ps` showing cloudops-app (:8000), grafana (:3000), and prometheus (:9090) containers up." },
  { title: "Prometheus Alert Rules Active", file: "/evidence/cloudops-prometheus-alerts.png", detail: "Prometheus evaluating ServiceDown, HighRequestLatencyP95, and firing/pending HighHttpErrorRate (value: 10%)." },
  { title: "Grafana Chaos Injection Drill (DOWN)", file: "/evidence/cloudops-grafana-chaos-down.png", detail: "CloudOps Observability Dashboard capturing ServiceDown status, latency percentile spike, and 5xx surge during chaos drill." },
  { title: "Grafana Recovery State (UP)", file: "/evidence/cloudops-grafana-recovered-up.png", detail: "Dashboard confirming recovery back to Service Up Status: UP with stabilized GET QPS and zero ongoing 5xx." },
];

const COMPACT_STACK = [
  { category: "Cloud & State", items: ["AWS EC2 (AL2023)", "Amazon VPC", "AWS SSM", "Amazon ECR", "S3 & DynamoDB Lock"] },
  { category: "IaC & Delivery", items: ["Terraform >=1.5", "GitHub Actions", "OIDC (STS)", "IAM Roles"] },
  { category: "Container & Sec", items: ["Docker (Multi-Stage)", "UID 10001", "Trivy", "Docker Compose"] },
  { category: "Service & QA", items: ["Python 3.11", "FastAPI", "Uvicorn", "Pytest", "Flake8"] },
  { category: "Observability", items: ["Prometheus v2.54.1", "Grafana v11.2.0", "RED Metrics", "Chaos Probes"] },
];

const KEY_LEARNINGS = [
  {
    topic: "IaC Module Sync & State Hygiene",
    detail: "Keeping root environments (environments/dev) aligned with populated modules/* prevents documentation and runnable Terraform HCL from drifting apart.",
  },
  {
    topic: "Keyless OIDC vs Static CI Secrets",
    detail: "Using GitHub OIDC (id-token: write) with scoped branch trust conditions removes static AWS secret rotation overhead.",
  },
  {
    topic: "Cost-Aware VPC Trade-offs",
    detail: "Omitting a dev NAT Gateway saves ~$32/mo but requires explicit public-subnet security boundaries and a clear upgrade path to ALB + private subnets.",
  },
  {
    topic: "Container Security & Gate Policy",
    detail: "Non-root UID 10001 two-stage builds curb breakout impact, while choosing Trivy exit-code 0 vs 1 defines whether CVE scans warn or block builds.",
  },
  {
    topic: "Deterministic Rollback Mechanics",
    detail: "Rollback automation must explicitly preserve or tag :previous prior to swapping containers rather than assuming pre-existing ECR tags.",
  },
  {
    topic: "Instrumentation Hygiene & Chaos Drills",
    detail: "Filtering /metrics scrapes from RED counters and triggering /chaos/* alerts validates that Prometheus alert expressions fire reliably within 30s.",
  },
];

export default function CloudOpsPlatformDetail({
  onBackToProjects,
  onNavigateCaseStudy,
  onOpenArchitecture,
}) {
  const { triggerTapHaptic } = useHaptics();
  const [activeSection, setActiveSection] = useState("overview");
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [expandedControls, setExpandedControls] = useState({ iam: true });
  const [expandedTestCat, setExpandedTestCat] = useState("B");
  const [expandedChallenges, setExpandedChallenges] = useState({});
  const [showEvidenceDrawer, setShowEvidenceDrawer] = useState(true);
  const [lightboxItem, setLightboxItem] = useState(null);

  const project = PROJECTS.find((p) => p.slug === "cloudops-platform");
  const prevProject = PROJECTS.find((p) => p.slug === "lanka-microjob");
  const nextProject = PROJECTS.find((p) => p.slug === "dengue-risk-mlops");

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

  useEffect(() => {
    if (!lightboxItem) return undefined;
    const onEsc = (e) => {
      if (e.key === "Escape") setLightboxItem(null);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [lightboxItem]);

  if (!project) return null;

  const jumpTo = (id) => {
    triggerTapHaptic();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleMap = (setter, key) => {
    triggerTapHaptic();
    setter((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeStage = CLOUDOPS_PIPELINE_STAGES[activeStageIdx] || CLOUDOPS_PIPELINE_STAGES[0];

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

  return (
    <section className={styles.section} aria-labelledby="cloudops-hero-title">
      <div className="section-inner">
        {/* Top Bar */}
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
            Projects / 02 · CloudOps Platform
          </span>
        </div>

        {/* SECTION 1: COMPACT PROJECT HERO */}
        <header className={styles.heroCard}>
          <div className={styles.heroBadges}>
            <span className={styles.numBadge}>Project 02</span>
            <span className={styles.catBadge}>Cloud Engineering &amp; DevOps</span>
            <span className={styles.typeBadge}>Individual Project</span>
            <span className={styles.roleBadge}>Role: Cloud &amp; DevOps Engineer</span>
          </div>

          <h1 id="cloudops-hero-title" className={styles.heroTitle}>
            CloudOps Platform
          </h1>
          <p className={styles.heroDesc}>
            An individual CloudOps platform provisioning a zero-NAT AWS VPC and EC2 host via Terraform, deploying a non-root FastAPI service through keyless GitHub Actions OIDC, Trivy scanning, AWS SSM auto-rollback, and Prometheus/Grafana RED alerting.
          </p>

          <div className={styles.heroTags}>
            {HERO_STACK.map((t) => (
              <span key={t} className={styles.heroTag}>
                {t}
              </span>
            ))}
          </div>

          <div className={styles.heroActions}>
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.primaryBtn}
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
              className={styles.accentBtn}
              onClick={() => {
                triggerTapHaptic();
                onOpenArchitecture?.("cloudops-platform");
              }}
            >
              Architecture Explorer ⤢
            </button>
          </div>
        </header>

        {/* COMPACT SECTION NAVIGATOR */}
        <nav className={styles.tocBar} aria-label="CloudOps page sections">
          {TOC_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`${styles.tocBtn} ${activeSection === item.id ? styles.tocBtnActive : ""}`}
              onClick={() => jumpTo(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* SECTION 2: OVERVIEW & ENGINEERING HIGHLIGHTS */}
        <section id="overview" className={styles.sectionBlock}>
          <h2 className={styles.sectionHeading}>Overview &amp; Engineering Highlights</h2>

          <div className={styles.summaryTrioGrid}>
            <article className={styles.infoCard}>
              <span className={styles.infoLabel}>Problem</span>
              <p className={styles.infoText}>
                Console provisioning, static IAM CI keys, open port 22 SSH, root containers, and dev NAT Gateways introduce drift, avoidable attack surface, and unnecessary monthly AWS spend.
              </p>
            </article>

            <article className={styles.infoCard}>
              <span className={styles.infoLabel}>Objectives</span>
              <ul className={styles.objList}>
                <li>Reproducible modular Terraform IaC composition</li>
                <li>Keyless OIDC CI/CD with CVE visibility &amp; health gating</li>
                <li>Cost-conscious zero-NAT VPC without open SSH</li>
                <li>Instrumented FastAPI telemetry with live alert drills</li>
              </ul>
            </article>

            <article className={styles.infoCard}>
              <span className={styles.infoLabel}>Individual Ownership</span>
              <p className={styles.infoText}>
                End-to-end solo build: authored Terraform structure, hardened two-stage Dockerfile (UID 10001), GitHub OIDC + SSM workflows, FastAPI RED endpoints, Prometheus alert rules, and chaos runbook tests.
              </p>
            </article>
          </div>

          <div className={styles.featuresGrid}>
            {KEY_FEATURES.map((feat) => (
              <article key={feat.title} className={styles.featureCard}>
                <h3 className={styles.featureTitle}>{feat.title}</h3>
                <p className={styles.featureDesc}>{feat.summary}</p>
                <p className={styles.featureNote}>{feat.note}</p>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 3: INTERACTIVE ARCHITECTURE */}
        <section id="architecture" className={styles.sectionBlock}>
          <div className={styles.sectionHeaderRow}>
            <div>
              <h2 className={styles.sectionHeading}>Interactive Architecture</h2>
              <p className={styles.sectionSub}>
                Explore AWS Infrastructure, CI/CD &amp; Security, and Observability views - select any component node to inspect security roles, flows, and repo status.
              </p>
            </div>
          </div>

          {/* Compact Architecture Snapshot */}
          <div className={styles.snapshotGroupsGrid}>
            {SNAPSHOT_GROUPS.map((grp) => (
              <div key={grp.group} className={styles.snapshotGroupCard}>
                <span className={styles.snapshotGroupTitle}>{grp.group}</span>
                <div className={styles.snapshotItems}>
                  {grp.items.map((item) => (
                    <div key={item.label} className={styles.snapshotItemRow}>
                      <span className={styles.snapItemLabel}>{item.label}</span>
                      <strong className={styles.snapItemVal}>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <CloudOpsInteractiveArchitecture
            onExpandArchitecture={() => onOpenArchitecture?.("cloudops-platform")}
          />
        </section>

        {/* SECTION 4: ENGINEERING & SECURITY */}
        <section id="engineering" className={styles.sectionBlock}>
          <div className={styles.sectionHeaderRow}>
            <div>
              <h2 className={styles.sectionHeading}>Engineering &amp; Security</h2>
              <p className={styles.sectionSub}>
                Interactive 9-stage delivery lifecycle (`ci.yml` → `cd.yml`) paired with expandable defense-in-depth hardening controls.
              </p>
            </div>
          </div>

          {/* Visual 9-Stage CI/CD Workflow */}
          <div className={styles.pipelineSelectorGrid} role="tablist" aria-label="CI/CD pipeline stages">
            {CLOUDOPS_PIPELINE_STAGES.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                role="tab"
                aria-selected={activeStageIdx === idx}
                className={`${styles.stageChip} ${activeStageIdx === idx ? styles.stageChipActive : ""}`}
                onClick={() => {
                  triggerTapHaptic();
                  setActiveStageIdx(idx);
                }}
              >
                <span className={styles.stageChipNum}>{st.step}</span>
                <span className={styles.stageChipName}>{st.name}</span>
              </button>
            ))}
          </div>

          <article className={styles.stageDetailCard}>
            <div className={styles.stageDetailTop}>
              <div>
                <span className={styles.infoLabel}>Stage {activeStage.step}</span>
                <h3 className={styles.stageDetailTitle}>{activeStage.name}</h3>
              </div>
              <span className={styles.stageStatusPill}>{activeStage.status}</span>
            </div>

            <p className={styles.infoText}>{activeStage.description}</p>

            <div className={styles.stageMetaGrid}>
              <div className={styles.stageMetaBox}>
                <span className={styles.metaBoxLabel}>Technologies</span>
                <div className={styles.metaTechRow}>
                  {activeStage.tech.map((t) => (
                    <span key={t} className={styles.metaTechPill}>{t}</span>
                  ))}
                </div>
              </div>
              <div className={styles.stageMetaBox}>
                <span className={styles.metaBoxLabel}>Input</span>
                <code className={styles.metaCode}>{activeStage.input}</code>
              </div>
              <div className={styles.stageMetaBox}>
                <span className={styles.metaBoxLabel}>Output</span>
                <code className={styles.metaCode}>{activeStage.output}</code>
              </div>
            </div>
          </article>

          {/* Expandable Hardening Controls */}
          <div className={styles.accordionStack}>
            {HARDENING_CONTROLS.map((item) => {
              const isOpen = !!expandedControls[item.id];
              return (
                <article key={item.id} className={styles.accordionCard}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    className={styles.accordionTrigger}
                    onClick={() => toggleMap(setExpandedControls, item.id)}
                  >
                    <div className={styles.accordionLeft}>
                      <span className={styles.securityCode}>{item.code}</span>
                      <div>
                        <h3 className={styles.accordionTitle}>{item.title}</h3>
                        <p className={styles.accordionSummary}>{item.summary}</p>
                      </div>
                    </div>
                    <span className={styles.expandAction}>{isOpen ? "Hide −" : "Inspect Control +"}</span>
                  </button>

                  {isOpen && (
                    <div className={styles.accordionBody}>
                      <p className={styles.secRow}>
                        <span className={styles.labelRisk}>Risk:</span> {item.risk}
                      </p>
                      <p className={styles.secRow}>
                        <span className={styles.labelControl}>Implemented Control:</span> {item.control}
                      </p>
                      <ul className={styles.accordionList}>
                        {item.details.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION 5: TESTING & RESULTS */}
        <section id="testing" className={styles.sectionBlock}>
          <div className={styles.sectionHeaderRow}>
            <div>
              <h2 className={styles.sectionHeading}>Testing &amp; Results</h2>
              <p className={styles.sectionSub}>
                Truthful verification status across IaC, CI/CD, container security, SSM deployment, monitoring drills, and benchmarking. Expand any category to inspect commands and genuine evidence slots.
              </p>
            </div>
          </div>

          <div className={styles.testingSummaryStrip}>
            <span className={styles.summaryPillPass}>Local &amp; CI Verified: Terraform Validate · Flake8 · 7 Pytest · UID 10001 · Chaos Drills</span>
            <span className={styles.summaryPillWarn}>Not Tested Live: Terraform Modules Apply · AWS CD/Rollback</span>
            <span className={styles.summaryPillMiss}>Not Implemented: k6 Load Tests</span>
          </div>

          <div className={styles.testingStack}>
            {TESTING_CATEGORIES.map((cat) => {
              const isOpen = expandedTestCat === cat.code;
              return (
                <div key={cat.code} className={styles.testCategoryCard}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    className={styles.testCategoryHeader}
                    onClick={() => {
                      triggerTapHaptic();
                      setExpandedTestCat(isOpen ? "" : cat.code);
                    }}
                  >
                    <span className={styles.testCatTitle}>
                      {cat.code}. {cat.title}
                    </span>
                    <div className={styles.testSummaryBadges}>
                      {cat.items.map((it) => (
                        <span
                          key={it.name}
                          className={
                            it.status === "Passed"
                              ? styles.badgePassed
                              : it.status === "Not Tested"
                                ? styles.badgeNotTested
                                : styles.badgeNotImpl
                          }
                        >
                          {it.status}
                        </span>
                      ))}
                      <span className={styles.expandArrow}>{isOpen ? "−" : "+"}</span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className={styles.testItemsBody}>
                      {cat.items.map((it) => (
                        <div key={it.name} className={styles.testItemRow}>
                          <div className={styles.testItemTop}>
                            <strong className={styles.testItemName}>{it.name}</strong>
                            <span
                              className={
                                it.status === "Passed"
                                  ? styles.badgePassed
                                  : it.status === "Not Tested"
                                    ? styles.badgeNotTested
                                    : styles.badgeNotImpl
                              }
                            >
                              {it.status}
                            </span>
                          </div>
                          <p className={styles.infoText}>{it.detail}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Expandable Engineering Evidence Gallery */}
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
              <span>Verified Runtime &amp; Pipeline Screenshots (8 Captures)</span>
              <span>{showEvidenceDrawer ? "Hide Evidence −" : "View 8 Screenshots +"}</span>
            </button>

            {showEvidenceDrawer && (
              <div className={styles.evidenceGrid}>
                {EVIDENCE_SLOTS.map((slot) => (
                  <article key={slot.title} className={styles.evidenceCard}>
                    <button
                      type="button"
                      className={styles.evidenceThumbBtn}
                      style={{ padding: 0, border: "none", display: "block", width: "100%" }}
                      onClick={() => {
                        triggerTapHaptic();
                        setLightboxItem({
                          title: slot.title,
                          src: slot.file,
                          detail: slot.detail,
                        });
                      }}
                    >
                      <EvidenceThumb src={slot.file} alt={slot.title} pathLabel={slot.file} />
                    </button>
                    <div className={styles.evidenceBody}>
                      <h3 className={styles.evidenceTitle}>{slot.title}</h3>
                      <p className={styles.evidenceDesc}>{slot.detail}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SECTION 6: CHALLENGES & ARCHITECTURAL DECISIONS */}
        <section id="decisions" className={styles.sectionBlock}>
          <h2 className={styles.sectionHeading}>Challenges &amp; Architectural Decisions</h2>

          <div className={styles.costMetricsRow}>
            <div className={styles.costStat}>
              <span className={styles.metaBoxLabel}>Avoided NAT Gateway</span>
              <strong className={styles.costValue}>~$32 / month</strong>
              <span className={styles.costNote}>Documented dev VPC estimate (not billing invoice)</span>
            </div>
            <div className={styles.costStat}>
              <span className={styles.metaBoxLabel}>Compute Sizing</span>
              <strong className={styles.costValue}>t3.micro (Single-AZ)</strong>
              <span className={styles.costNote}>Free-tier eligible within AWS limits</span>
            </div>
            <div className={styles.costStat}>
              <span className={styles.metaBoxLabel}>State Lock Table</span>
              <strong className={styles.costValue}>PAY_PER_REQUEST</strong>
              <span className={styles.costNote}>DynamoDB on-demand; minimal idle cost</span>
            </div>
          </div>

          <div className={styles.challengesStack}>
            {CHALLENGES.map((item) => {
              const isOpen = !!expandedChallenges[item.title];
              return (
                <article key={item.title} className={styles.challengeCard}>
                  <div className={styles.challengeHeadRow}>
                    <h3 className={styles.challengeTitle}>{item.title}</h3>
                    <button
                      type="button"
                      className={styles.expandAction}
                      aria-expanded={isOpen}
                      onClick={() => toggleMap(setExpandedChallenges, item.title)}
                    >
                      {isOpen ? "Hide Breakdown −" : "Trade-offs, Costs & Evidence +"}
                    </button>
                  </div>
                  <p className={styles.secRow}>
                    <span className={styles.labelRisk}>Challenge:</span> {item.challenge}
                  </p>
                  <p className={styles.secRow}>
                    <span className={styles.labelControl}>Solution:</span> {item.solution}
                  </p>

                  {isOpen && (
                    <ul className={styles.accordionList}>
                      {item.details.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION 7: TECHNOLOGY STACK & KEY LEARNINGS */}
        <section id="learnings" className={styles.sectionBlock}>
          <h2 className={styles.sectionHeading}>Technology Stack &amp; Key Learnings</h2>

          <div className={styles.techGrid}>
            {COMPACT_STACK.map((grp) => (
              <div key={grp.category} className={styles.techGroupCard}>
                <span className={styles.stackCategory}>{grp.category}</span>
                <div className={styles.stackPills}>
                  {grp.items.map((item) => (
                    <span key={item} className={styles.stackPill}>{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.learningsGrid}>
            {KEY_LEARNINGS.map((item) => (
              <article key={item.topic} className={styles.learningCard}>
                <span className={styles.learningTopic}>{item.topic}</span>
                <p className={styles.infoText}>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* FOOTER & PREV/NEXT NAVIGATION */}
        <footer className={styles.pageFooter}>
          <nav className={styles.paginationRow} aria-label="Project pagination">
            {prevProject ? (
              <a
                href={prevProject.route}
                className={styles.navCard}
                onClick={(e) => handleRouteClick(e, prevProject.route)}
              >
                <span className={styles.navDir}>← Previous Project</span>
                <strong className={styles.navTitle}>
                  {prevProject.number} · {prevProject.title}
                </strong>
              </a>
            ) : (
              <div />
            )}

            {nextProject && (
              <a
                href={nextProject.route}
                className={`${styles.navCard} ${styles.navCardRight}`}
                onClick={(e) => handleRouteClick(e, nextProject.route)}
              >
                <span className={styles.navDir}>Next Project →</span>
                <strong className={styles.navTitle}>
                  {nextProject.number} · {nextProject.title}
                </strong>
              </a>
            )}
          </nav>
        </footer>
      </div>

      <EvidenceLightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </section>
  );
}
