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
    flowIn: "AWS Elastic IP (Public REST Traffic)",
    flowOut: "5 Spring Boot Microservices via k3s ClusterIP",
    upstream: ["ingress"],
    downstream: ["user-svc", "job-svc", "match-svc", "broker-svc", "notif-svc"],
    connected: ["ingress", "user-svc", "job-svc", "match-svc", "broker-svc", "notif-svc"],
    responsibility:
      "Acts as the single ingress gateway—routing /api/* paths, validating CORS preflight headers, and forwarding JWT authorization headers.",
    config: "Port :9000 mapped to NodePort 30900; routes /api/users/*, /api/jobs/*, /api/match/*, /api/broker/*, /api/notify/*.",
    detail:
      "Single ingress point for all backend traffic. Handles path-based routing (/api/users/*, /api/jobs/*, /api/match/*, /api/broker/*, /api/notify/*), CORS preflight, and JWT header propagation.",
    specs: [
      "Prevents direct external exposure of internal microservice ports",
      "Routes internal cluster traffic over k3s ClusterIP DNS names",
    ],
  },
  "user-svc": {
    id: "user-svc",
    layer: "k8s",
    title: "User Service (:9001)",
    technology: "Java, Spring Boot, Spring Security, JWT",
    meta: "ClusterIP 10.43.222.127 · Port 9001/TCP",
    flowIn: "Spring Cloud Gateway (/api/users/*)",
    flowOut: "Amazon RDS PostgreSQL (:5432) & Notification Service (:9005)",
    upstream: ["gateway"],
    downstream: ["rds", "notif-svc"],
    connected: ["gateway", "rds", "notif-svc"],
    responsibility:
      "Handles user registration, authentication, JWT issuance, role-based access control, and admin approval workflows.",
    config: "Internal k3s ClusterIP service on port 9001; unreachable directly from external internet.",
    detail:
      "Manages user registration, credential validation, JWT token issuance, role-based access control, and administrative account approval workflows.",
    specs: [
      "Spring Security + JWT authentication generation",
      "Emits user lifecycle events to Notification Service (:9005)",
    ],
  },
  "job-svc": {
    id: "job-svc",
    layer: "k8s",
    title: "Job Service (:9002)",
    technology: "Java, Spring Boot, Spring Data JPA",
    meta: "ClusterIP 10.43.200.132 · Port 9002/TCP",
    flowIn: "Spring Cloud Gateway (/api/jobs/*) & Broker Service (:9004)",
    flowOut: "Matching Service (:9003), Notification Service (:9005) & RDS PostgreSQL",
    upstream: ["gateway", "broker-svc"],
    downstream: ["match-svc", "notif-svc", "rds"],
    connected: ["gateway", "broker-svc", "match-svc", "notif-svc", "rds"],
    responsibility:
      "Manages job postings, candidate applications, capacity locking, and triggers matching and notification workflows.",
    config: "Internal k3s ClusterIP service on port 9002 with transactional JPA persistence to RDS.",
    detail:
      "Core job marketplace service managing job posts, candidate application lifecycles, and worker capacity locking with transactional database updates.",
    specs: [
      "Triggers deterministic matching and notification events on job/application updates",
      "Enforces capacity locking and relational integrity in PostgreSQL",
    ],
  },
  "match-svc": {
    id: "match-svc",
    layer: "k8s",
    title: "Matching Service (:9003)",
    technology: "Java, Spring Boot",
    meta: "ClusterIP 10.43.96.184 · Port 9003/TCP",
    flowIn: "Spring Cloud Gateway (/api/match/*) & Job Service (:9002)",
    flowOut: "Amazon RDS PostgreSQL (Skills & Districts)",
    upstream: ["gateway", "job-svc"],
    downstream: ["rds"],
    connected: ["gateway", "job-svc", "rds"],
    responsibility:
      "Computes deterministic job-worker suitability using skill coverage ratios and district compatibility.",
    config: "Internal k3s ClusterIP service on port 9003 reading normalized skill and district tables.",
    detail:
      "Deterministic matching engine that scores candidate suitability using skill coverage ratios and Sri Lankan district compatibility.",
    specs: [
      "Deterministic rule-based scoring without opaque black-box latency",
      "Reads normalized skill and district tables from Amazon RDS",
    ],
  },
  "broker-svc": {
    id: "broker-svc",
    layer: "k8s",
    title: "Broker Service (:9004)",
    technology: "Java, Spring Boot",
    meta: "ClusterIP 10.43.77.201 · Port 9004/TCP",
    flowIn: "Spring Cloud Gateway (/api/broker/*)",
    flowOut: "Job Service (:9002) & Amazon RDS PostgreSQL",
    upstream: ["gateway"],
    downstream: ["job-svc", "rds"],
    connected: ["gateway", "job-svc", "rds"],
    responsibility:
      "Supports offline worker registration, proxy job placements, and commission calculations.",
    config: "Internal k3s ClusterIP service on port 9004; forwards proxy applications to Job Service.",
    detail:
      "Enables field brokers to register offline workers, submit proxy job placements, and track placement commissions accurately.",
    specs: [
      "Coordinates proxy job placements with Job Service (:9002)",
      "Persists commission calculations and placement records in RDS",
    ],
  },
  "notif-svc": {
    id: "notif-svc",
    layer: "k8s",
    title: "Notification Service (:9005)",
    technology: "Java, Spring Boot",
    meta: "ClusterIP 10.43.10.249 · Port 9005/TCP",
    flowIn: "Gateway (/api/notify/*), User (:9001) & Job (:9002)",
    flowOut: "Amazon RDS PostgreSQL (Audit Logs)",
    upstream: ["gateway", "user-svc", "job-svc"],
    downstream: ["rds"],
    connected: ["gateway", "user-svc", "job-svc", "rds"],
    responsibility:
      "Processes system/user notification events, runs simulated providers, and persists audit logs.",
    config: "Internal k3s ClusterIP service on port 9005; persists event audit history in PostgreSQL.",
    detail:
      "Captures system and user activity events, dispatches simulated notification payloads, and writes immutable audit logs to PostgreSQL.",
    specs: [
      "Decoupled event audit log persistence for approvals & job placements",
      "Simulated notification providers for safe test and load runs",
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
    meta: "100 Peak VUs · 48,210 Requests · 0.00% Errors",
    flowIn: "Simulated Concurrent API Traffic",
    flowOut: "AWS Elastic IP → Spring Cloud Gateway (:30900)",
    upstream: [],
    downstream: ["ingress"],
    connected: ["ingress"],
    responsibility:
      "Validates gateway routing, mixed read/write API stability, and p95 response latency under concurrent virtual user load.",
    config: "Targets api-gateway:30900 with 100 peak VUs (~480 ms p95, 0.00% HTTP failures).",
    detail:
      "Simulates concurrent mixed read/write API traffic against the Elastic IP entrypoint to validate stability before release.",
    specs: [
      "100 peak virtual users, 48,210 checked requests, 0.00% HTTP failures",
      "Single-node k3s test benchmark (~480 ms p95 latency)",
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
