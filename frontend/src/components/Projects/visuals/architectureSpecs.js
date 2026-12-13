export const LANKA_NODES = {
  client: {
    id: "client",
    layer: "client-gateway",
    title: "React SPA (Vercel Edge)",
    technology: "React, Vite, HTTPS REST",
    meta: "HTTPS Client Layer · Vercel Edge Network",
    flowIn: "End Users (Job Seekers, Employers, Brokers, Admins)",
    flowOut: "AWS Elastic IP → Spring Cloud Gateway (:9000)",
    upstream: [],
    downstream: ["ingress"],
    connected: ["ingress"],
    responsibility:
      "Renders role-based marketplace workflows for job seekers, employers, field brokers, and administrators.",
    config: "Hosted on Vercel; sends CORS-enabled HTTPS REST requests with JWT Bearer tokens.",
    detail:
      "Serves the React web application over HTTPS. Sends authenticated REST API requests with JWT bearer tokens to the backend API Gateway.",
    specs: [
      "Role-based UI flows for workers, employers, brokers & admin approvals",
      "Cross-origin HTTPS API calls routed through Spring Cloud Gateway CORS rules",
    ],
  },
  ingress: {
    id: "ingress",
    layer: "aws",
    title: "AWS Elastic IP & EC2 Host",
    technology: "AWS Elastic IP, AWS EC2 (Ubuntu Linux)",
    meta: "Static Public IP · NodePort :30900 / :30300",
    flowIn: "Vercel React Frontend & k6 Load Generator",
    flowOut: "Spring Cloud Gateway (:9000 via NodePort 30900)",
    upstream: ["client", "k6"],
    downstream: ["gateway"],
    connected: ["client", "k6", "gateway"],
    responsibility:
      "Provides a stable public IPv4 entrypoint and Ubuntu Linux compute host running the single-node self-managed k3s cluster.",
    config: "Self-managed k3s on single EC2 instance (not Amazon EKS); NodePorts 30900 (API) & 30300 (Frontend).",
    detail:
      "Provides a static public IP entrypoint for the AWS EC2 instance running the single-node k3s Kubernetes cluster so frontend endpoints stay stable across restarts.",
    specs: [
      "Exposes API Gateway via Kubernetes NodePort 30900",
      "Target for k6 mixed-workload stress tests (100 VUs, 0% errors)",
    ],
  },
  gateway: {
    id: "gateway",
    layer: "k8s",
    title: "Spring Cloud Gateway (:9000)",
    technology: "Java, Spring Boot, Spring Cloud Gateway",
    meta: "NodePort 30900 · ClusterIP 10.43.57.81",
    flowIn: "AWS Elastic IP / Vercel SPA (HTTPS REST Traffic)",
    flowOut: "5 Spring Boot Microservices via k3s ClusterIP",
    upstream: ["ingress"],
    downstream: ["user-svc", "job-svc", "match-svc", "broker-svc", "notif-svc"],
    connected: ["ingress", "user-svc", "job-svc", "match-svc", "broker-svc", "notif-svc"],
    responsibility:
      "Single ingress gateway routing /auth/**, /jobs/**, /applications/**, /matches/**, /brokers/**, and /notifications/** while enforcing CORS deduplication and JWT header forwarding.",
    config: "Port :9000 mapped to NodePort 30900; aggregates OpenAPI docs at /api-docs/<service> and sets DedupeResponseHeader.",
    detail:
      "Single ingress point for all backend traffic. Routes domain paths across the five ClusterIP services, handles CORS preflight, and forwards JWT Authorization headers.",
    specs: [
      "Prevents direct external exposure of internal microservice ports (:9001–:9005)",
      "Routes internal cluster traffic over k3s ClusterIP DNS names",
    ],
  },
  "user-svc": {
    id: "user-svc",
    layer: "k8s",
    title: "User Service (:9001)",
    technology: "Java 21, Spring Boot, Spring Security, JJWT",
    meta: "ClusterIP 10.43.222.127 · Port 9001/TCP",
    flowIn: "Spring Cloud Gateway (/auth/**)",
    flowOut: "Amazon RDS PostgreSQL (:5432) & Notification Service (:9005)",
    upstream: ["gateway"],
    downstream: ["rds", "notif-svc"],
    connected: ["gateway", "rds", "notif-svc"],
    responsibility:
      "Handles worker/employer registration, admin approval queues, credential verification, HS256 JWT issuance, and RBAC.",
    config: "Internal k3s ClusterIP service on port 9001; shares JWT_SECRET and admin bootstrap config via ConfigMap/Secret.",
    detail:
      "Manages registration, login, JWT token generation (ADMIN, EMPLOYER, WORKER), profile queries, and admin account approvals.",
    specs: [
      "HS256 JWT issuance with uid, name, role, and worker skills claims",
      "Emits lifecycle events to Notification Service (:9005)",
    ],
  },
  "job-svc": {
    id: "job-svc",
    layer: "k8s",
    title: "Job Service (:9002)",
    technology: "Java 21, Spring Boot, Spring Data JPA",
    meta: "ClusterIP 10.43.200.132 · Port 9002/TCP",
    flowIn: "Spring Cloud Gateway (/jobs/**, /applications/**) & Broker Service (:9004)",
    flowOut: "Matching Service (:9003), Notification Service (:9005) & RDS PostgreSQL",
    upstream: ["gateway", "broker-svc"],
    downstream: ["match-svc", "notif-svc", "rds"],
    connected: ["gateway", "broker-svc", "match-svc", "notif-svc", "rds"],
    responsibility:
      "Manages job postings, application lifecycles (APPLIED -> ACCEPTED -> COMPLETED), slot reservation for broker placements, and moderation flags.",
    config: "Internal k3s ClusterIP service on port 9002 with transactional Spring Data JPA persistence.",
    detail:
      "Core job and application service handling postings, worker applications, owner capacity locking, and broker placement slot reservations.",
    specs: [
      "Prevents duplicate worker applications (HTTP 409) and enforces ownership checks",
      "Updates slot availability atomically and cascades job cancellation",
    ],
  },
  "match-svc": {
    id: "match-svc",
    layer: "k8s",
    title: "Matching Service (:9003)",
    technology: "Java 21, Spring Boot",
    meta: "ClusterIP 10.43.96.184 · Port 9003/TCP",
    flowIn: "Spring Cloud Gateway (/matches/**) & Job Service (:9002)",
    flowOut: "Amazon RDS PostgreSQL (Match Audit History)",
    upstream: ["gateway", "job-svc"],
    downstream: ["rds"],
    connected: ["gateway", "job-svc", "rds"],
    responsibility:
      "Scores job-worker compatibility deterministically using skill coverage weight (90) plus same-district bonus (10), persisting single-match audit history.",
    config: "Internal k3s ClusterIP service on port 9003; labels scores Strong (>=70), Possible (>=40), or Weak.",
    detail:
      "Deterministic rule-based matching engine scoring candidate skill overlap and Sri Lankan district proximity for single-job audits and batch feeds (up to 200 jobs).",
    specs: [
      "Rule-based scoring (0–100) with predictable sub-millisecond computation",
      "Persists single-match results to PostgreSQL while keeping batch feed stateless",
    ],
  },
  "broker-svc": {
    id: "broker-svc",
    layer: "k8s",
    title: "Broker Service (:9004)",
    technology: "Java 21, Spring Boot",
    meta: "ClusterIP 10.43.77.201 · Port 9004/TCP",
    flowIn: "Spring Cloud Gateway (/brokers/**)",
    flowOut: "Job Service (:9002), Notification (:9005) & RDS PostgreSQL",
    upstream: ["gateway"],
    downstream: ["job-svc", "notif-svc", "rds"],
    connected: ["gateway", "job-svc", "notif-svc", "rds"],
    responsibility:
      "Manages broker onboarding (BRK-XXXX approval), offline worker rosters, eligible-job lookups, proxy placements, and 7.5% commission recording.",
    config: "Internal k3s ClusterIP service on port 9004; calls Job Service synchronously via RestClient for slot reservation.",
    detail:
      "Enables approved field brokers to represent offline workers, discover eligible jobs, reserve slots via Job Service, and track recorded placement commissions.",
    specs: [
      "Synchronous HTTP client calls to Job Service (:9002) for slot booking",
      "Enforces strict broker-id ownership checks (HTTP 403 on cross-broker access)",
    ],
  },
  "notif-svc": {
    id: "notif-svc",
    layer: "k8s",
    title: "Notification Service (:9005)",
    technology: "Java 21, Spring Boot",
    meta: "ClusterIP 10.43.10.249 · Port 9005/TCP",
    flowIn: "Gateway (/notifications/**), User (:9001), Job (:9002) & Broker (:9004)",
    flowOut: "Amazon RDS PostgreSQL (Notification History)",
    upstream: ["gateway", "user-svc", "job-svc", "broker-svc"],
    downstream: ["rds"],
    connected: ["gateway", "user-svc", "job-svc", "broker-svc", "rds"],
    responsibility:
      "Persists notification history, serves recipient inbox queries, and executes simulated email/SMS delivery logged as SIMULATED.",
    config: "Internal k3s ClusterIP service on port 9005 authenticated via shared INTERNAL_SERVICE_TOKEN.",
    detail:
      "Captures user/job/broker activity events, records recipient audit logs in PostgreSQL, and runs simulated email/SMS delivery without external SMTP/SMS keys.",
    specs: [
      "Persists alert logs and recipient statistics in PostgreSQL",
      "Simulated delivery providers ensure safe automated load and integration testing",
    ],
  },
  rds: {
    id: "rds",
    layer: "aws",
    title: "Amazon RDS PostgreSQL",
    technology: "Amazon RDS, PostgreSQL, AWS VPC Private Subnet",
    meta: "Private Subnet · Port 5432/TCP",
    flowIn: "All 5 Domain Microservices (Connection Pooling)",
    flowOut: "Relational Persistence & Transaction Isolation",
    upstream: ["user-svc", "job-svc", "match-svc", "broker-svc", "notif-svc"],
    downstream: [],
    connected: ["user-svc", "job-svc", "match-svc", "broker-svc", "notif-svc"],
    responsibility:
      "Provides managed relational storage isolated inside a private VPC subnet so cluster pod restarts never lose data.",
    config: "Private VPC subnet (no public IP); enforces foreign-key constraints and connection pooling.",
    detail:
      "Managed relational database deployed inside an isolated AWS VPC private subnet, ensuring backend pods store relational state outside ephemeral container lifecycles.",
    specs: [
      "Foreign-key constraints and transaction isolation across marketplace workflows",
      "Private subnet isolation unreachable directly from the public internet",
    ],
  },
  cicd: {
    id: "cicd",
    layer: "cicd",
    title: "AWS CodePipeline & CodeBuild",
    technology: "GitHub Webhooks, AWS CodePipeline, AWS CodeBuild, Maven, Docker",
    meta: "GitHub (main) → buildspec.yml → ECR",
    flowIn: "Git Push to main branch",
    flowOut: "Amazon ECR Image Push → k3s Rolling Update",
    upstream: [],
    downstream: ["ecr", "gateway"],
    connected: ["ecr", "gateway"],
    responsibility:
      "Automates source detection, Maven testing, JAR packaging, and Docker image builds on every push to main.",
    config: "Uses buildspec.yml inside AWS CodeBuild; pushes tagged service images to Amazon ECR.",
    detail:
      "Automated CI/CD workflow triggered by GitHub webhooks: CodeBuild executes buildspec.yml to run Maven tests, build Docker images, push to Amazon ECR, and trigger k3s rolling updates.",
    specs: [
      "Zero manual SSH builds; reproducible container digests in Amazon ECR",
      "Kubernetes readiness/liveness health checks verify rollout completion",
    ],
  },
  ecr: {
    id: "ecr",
    layer: "aws",
    title: "Amazon ECR Container Registry",
    technology: "Amazon Elastic Container Registry, Docker",
    meta: "Private Docker Registry",
    flowIn: "AWS CodeBuild (Docker Push)",
    flowOut: "k3s Cluster on AWS EC2 (Image Pull)",
    upstream: ["cicd"],
    downstream: ["gateway"],
    connected: ["cicd", "gateway"],
    responsibility:
      "Stores private versioned Docker images for the microservices before k3s pulls them during rolling updates.",
    config: "Authenticated pushes from AWS CodeBuild; k3s pulls updated container digests on rollout.",
    detail:
      "Private container registry hosting verified Docker images built by CodeBuild for deployment into the EC2 k3s cluster.",
    specs: [
      "Decouples CI image builds from runtime EC2 pod scheduling",
      "Supports deterministic image pulls during rolling updates",
    ],
  },
  k6: {
    id: "k6",
    layer: "cicd",
    title: "k6 Mixed-Workload Load Test",
    technology: "Grafana k6 (JavaScript)",
    meta: "100 Peak VUs · 10,596 Requests · 0% Failures",
    flowIn: "Simulated Concurrent API Traffic",
    flowOut: "AWS Elastic IP → Spring Cloud Gateway (:30900)",
    upstream: [],
    downstream: ["ingress"],
    connected: ["ingress"],
    responsibility:
      "Validates gateway routing, mixed read/write API stability, and p95 response latency under concurrent virtual user load.",
    config: "Targets api-gateway:30900 with 100 peak VUs (~437 ms p95, 10,596 requests, 0.00% HTTP failures).",
    detail:
      "Simulates concurrent mixed read/write API traffic against the Elastic IP entrypoint to validate single-node k3s stability.",
    specs: [
      "100 peak virtual users, 10,596 HTTP requests, 0% HTTP failures",
      "Single-node EC2 k3s benchmark (~437 ms p95 response time)",
    ],
  },
};

export const CLOUDOPS_NODES = {
  github: {
    id: "github",
    title: "GitHub Actions CI Gate",
    meta: "Flake8 · Pytest · 2-Stage Docker · Trivy",
    flowIn: "Git Push or Pull Request",
    flowOut: "AWS IAM OIDC STS & Trivy Scan",
    connected: ["oidc"],
    detail:
      "Validates Python code style (Flake8) and application behavior (Pytest), builds a hardened two-stage python:3.11-slim image, and scans for CVEs with Trivy before deployment.",
    specs: [
      "Non-root container user cloudops (UID 10001) with stdlib HEALTHCHECK",
      "Fails fast on lint, unit test, or critical container vulnerabilities",
    ],
  },
  oidc: {
    id: "oidc",
    title: "AWS IAM OIDC Federation",
    meta: "AssumeRoleWithWebIdentity · Zero Static Secrets",
    flowIn: "GitHub Actions OIDC Token",
    flowOut: "Amazon ECR & AWS SSM Run Command",
    connected: ["github", "ecr", "fastapi"],
    detail:
      "Authenticates GitHub Actions workflows to AWS using short-lived OIDC federation tokens instead of storing long-lived AWS_ACCESS_KEY_ID / SECRET keys in repository secrets.",
    specs: [
      "Scoped IAM trust policy restricted to the repository OIDC subject",
      "Temporary credentials expire automatically after workflow completion",
    ],
  },
  ecr: {
    id: "ecr",
    title: "Amazon ECR Registry",
    meta: "Private Registry · :sha & :previous Tags",
    flowIn: "GitHub Actions Docker Push",
    flowOut: "EC2 Container Pull via SSM",
    connected: ["oidc", "fastapi"],
    detail:
      "Stores immutable commit-SHA Docker images alongside the :previous tag so failed health checks during deployment can automatically roll back to the last healthy container.",
    specs: [
      "EC2 pulls images using IAM instance profile (AmazonEC2ContainerRegistryReadOnly)",
      "Deterministic commit-SHA traceability from Git commit to running container",
    ],
  },
  fastapi: {
    id: "fastapi",
    title: "FastAPI Service on EC2 (Zero-NAT VPC)",
    meta: "Terraform IaC · Port 22 Closed · AWS SSM",
    flowIn: "AWS SSM Run Command & Client Traffic",
    flowOut: "Prometheus (/metrics) & Auto-Rollback (:previous)",
    connected: ["oidc", "ecr", "observability"],
    detail:
      "Instrumented FastAPI microservice running on Terraform-managed EC2 inside a zero-NAT dev VPC (~$32/month saved). Port 22 is closed; deployments run via AWS SSM and revert to :previous if /health fails.",
    specs: [
      "Split probes: /health (liveness) and /ready (returns HTTP 503 when unready)",
      "Exposes Prometheus RED metrics at /metrics while excluding scrape traffic",
    ],
  },
  observability: {
    id: "observability",
    title: "Prometheus & Grafana Observability",
    meta: "RED Telemetry · Chaos-Validated Alerts",
    flowIn: "FastAPI /metrics & Chaos Endpoints",
    flowOut: "ServiceDown · HighHttpErrorRate · HighRequestLatencyP95",
    connected: ["fastapi"],
    detail:
      "Collects Request Rate, Error Rate, and Duration (RED) metrics in Prometheus and triggers Grafana alerts validated via live chaos injection and traffic simulation scripts.",
    specs: [
      "Chaos drills: /chaos/toggle-readiness, /chaos/error, /chaos/inject-latency",
      "Validated end-to-end with compose.yaml, simulate_traffic.py & health_check.py",
    ],
  },
};

export const DENGUE_NODES = {
  ingestion: {
    id: "ingestion",
    title: "Case & Weather Data Preprocessing",
    meta: "Pandas · Complete-Weather Filtering",
    flowIn: "Historical Epidemiological & Climate Records",
    flowOut: "Chronological Train / Validation Split",
    connected: ["split"],
    detail:
      "Loads historical dengue case counts and meteorological variables, applying complete-weather filtering to ensure consistent time-series intervals before feature generation.",
    specs: [
      "Removes incomplete weather windows prior to computing rolling indicators",
      "Standardizes schema types and date ordering with Pandas",
    ],
  },
  split: {
    id: "split",
    title: "Chronological Split & Feature Engineering",
    meta: "13,150 Train / 2,800 Val · Zero Target Leakage",
    flowIn: "Filtered Historical Records",
    flowOut: "Scikit-learn & XGBoost Training",
    connected: ["ingestion", "modeling"],
    detail:
      "Partitions records strictly in chronological order rather than random k-fold shuffling, preventing future weather or outbreak counts from leaking into earlier training windows.",
    specs: [
      "Computes rolling lag features and weather moving averages",
      "Transformations fitted strictly on the training period only",
    ],
  },
  modeling: {
    id: "modeling",
    title: "Model Training & Benchmark Comparison",
    meta: "Scikit-learn & XGBoost · Multi-Model Eval",
    flowIn: "Engineered Lag & Weather Feature Matrix",
    flowOut: "MLflow Experiment Tracking & Evaluation",
    connected: ["split", "mlflow"],
    detail:
      "Trains and compares Logistic Regression, Random Forest, and XGBoost classifiers for dengue outbreak risk classification, prioritizing recall on high-risk periods.",
    specs: [
      "Champion model (XGBoost) achieves 84.37% HIGH-Risk recall",
      "Classifies outbreak risk tiers rather than overfitting raw noisy counts",
    ],
  },
  mlflow: {
    id: "mlflow",
    title: "MLflow Tracking & Provenance",
    meta: "v20260926T-8605deab · best_model_test.json",
    flowIn: "Trained Candidate Models & Validation Scores",
    flowOut: "Reproducible Evaluation & Serving Artifacts",
    connected: ["modeling"],
    detail:
      "Logs parameters, metrics, and versioned artifacts in MLflow and locks decision thresholds before final test evaluation so results remain reproducible and auditable.",
    specs: [
      "Recorded metrics: 0.7888 Test Macro F1 · 0.7612 Validation Macro F1",
      "Provenance artifact (best_model_test.json) preserves run metadata & thresholds",
    ],
  },
};
