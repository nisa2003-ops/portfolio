import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  LANKA_NODES,
  CLOUDOPS_NODES,
  DENGUE_NODES,
} from "./visuals/architectureSpecs";
import ArchitectureInspector from "./visuals/ArchitectureInspector";
import styles from "./ArchitectureModal.module.css";

const MICROSERVICES = [
  {
    name: "API Gateway",
    port: ":9000",
    bullets: ["Single Entry Point", "Request Routing", "CORS Handling & JWT Propagation"],
  },
  {
    name: "User Service",
    port: ":9001",
    bullets: ["User Registration", "JWT Auth Generation", "Admin Approval Flow"],
  },
  {
    name: "Job Service",
    port: ":9002",
    bullets: ["Job Post Management", "Application Lifecycle", "Capacity Locking"],
  },
  {
    name: "Matching Service",
    port: ":9003",
    bullets: ["Skill Coverage Score", "District Compatibility", "Deterministic Engine"],
  },
  {
    name: "Broker Service",
    port: ":9004",
    bullets: ["Offline Worker Management", "Proxy Placements", "Commission Math"],
  },
  {
    name: "Notification Svc",
    port: ":9005",
    bullets: ["Event Audit Logs", "Simulated Providers", "System Notifications"],
  },
];

const CLOUDOPS_MODULES = [
  {
    name: "module.vpc",
    meta: "Zero-NAT Dev",
    bullets: ["Public subnet + Internet Gateway", "Omits NAT Gateway (~$32/mo saved)", "DNS & route table configuration"],
  },
  {
    name: "module.security_groups",
    meta: "Port 22 Closed",
    bullets: ["No SSH ingress exposed to internet", "HTTP/app ports scoped cleanly", "Managed access via AWS SSM"],
  },
  {
    name: "module.iam",
    meta: "OIDC + SSM",
    bullets: ["GitHub Actions OIDC AssumeRoleWithWebIdentity", "EC2 instance profile (SSMCore + ECRReadOnly)", "Zero long-lived IAM access keys"],
  },
  {
    name: "module.ecr & ec2",
    meta: "Compute & Registry",
    bullets: ["Private Amazon ECR repository (:sha, :previous)", "EC2 host running hardened Docker container", "Optional S3 + DynamoDB Terraform state lock"],
  },
];

const CLOUDOPS_ALERTS = [
  {
    name: "ServiceDown",
    endpoint: "/chaos/toggle-readiness",
    bullets: ["Readiness probe returns HTTP 503 when unready", "Separate liveness (/health) vs readiness (/ready)", "Validated via health_check.py"],
  },
  {
    name: "HighHttpErrorRate",
    endpoint: "/chaos/error",
    bullets: ["Triggers when 5xx rate exceeds 5%", "Prometheus RED counters (http_requests_total)", "Excludes /metrics scrape traffic"],
  },
  {
    name: "HighRequestLatencyP95",
    endpoint: "/chaos/inject-latency",
    bullets: ["Triggers when P95 exceeds 500 ms", "Histogram http_request_duration_seconds", "Validated with simulate_traffic.py & Grafana"],
  },
];

const DENGUE_STAGES = [
  {
    name: "1. Data Preprocessing",
    meta: "Pandas",
    bullets: ["Historical dengue case counts & climate records", "Complete-weather filtering", "Rolling lag features & weather moving averages"],
  },
  {
    name: "2. Chronological Split",
    meta: "13,150 / 2,800",
    bullets: ["Time-ordered train & validation split", "Fitted strictly on training period", "Prevents temporal target leakage"],
  },
  {
    name: "3. Model Comparison & MLflow",
    meta: "Scikit-learn & XGBoost",
    bullets: ["Compared Logistic Regression, Random Forest & XGBoost", "Tracked parameters, metrics & runs in MLflow", "Champion selected: XGBoost (v20260926T-8605deab)"],
  },
  {
    name: "4. Evaluation & Provenance",
    meta: "best_model_test.json",
    bullets: ["HIGH-Risk Recall: 84.37% (0.8437 sensitivity)", "Test Macro F1: 0.7888 · Validation Macro F1: 0.7612", "Frozen decision thresholds for reproducibility"],
  },
];

function InteractiveLankaSvg() {
  const [selected, setSelected] = useState("gateway");
  const node = LANKA_NODES[selected] || LANKA_NODES.gateway;

  const isSel = (id) => selected === id;
  const strokeFor = (id, base = "#475569") =>
    isSel(id) ? "#a78bfa" : node.connected?.includes(id) ? "#38bdf8" : base;
  const widthFor = (id) => (isSel(id) ? 2.5 : 1.5);

  const onNodeKey = (e, id) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected(id);
    }
  };

  return (
    <div className={styles.interactiveDiagramWrap}>
      <p className={styles.svgInteractiveHint}>
        Click any component box in the diagram to inspect its port, Kubernetes routing, upstream/downstream flow, and responsibilities.
      </p>

      <div className={styles.inlineSvgContainer}>
        <svg
          viewBox="0 0 960 440"
          className={styles.inlineSvg}
          role="img"
          aria-label="Interactive Lanka MicroJob Distributed Cloud Architecture Diagram"
        >
          <rect x="0" y="0" width="960" height="440" rx="14" fill="#0d1322" />

          {/* Client -> Elastic IP -> API Gateway */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect React SPA on Vercel"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("client")}
            onKeyDown={(e) => onNodeKey(e, "client")}
          >
            <rect x="28" y="34" width="180" height="72" rx="8" fill="#152238" stroke={strokeFor("client")} strokeWidth={widthFor("client")} />
            <text x="118" y="60" textAnchor="middle" fill="#f8fafc" fontSize="13" fontFamily="monospace" fontWeight="700">React SPA</text>
            <text x="118" y="80" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="sans-serif">Vercel Edge (HTTPS)</text>
          </g>

          <line x1="208" y1="70" x2="254" y2="70" stroke="#64748b" strokeWidth="2" />
          <polygon points="254,65 264,70 254,75" fill="#64748b" />

          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect AWS Elastic IP"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("ingress")}
            onKeyDown={(e) => onNodeKey(e, "ingress")}
          >
            <rect x="266" y="34" width="190" height="72" rx="8" fill="#152238" stroke={strokeFor("ingress")} strokeWidth={widthFor("ingress")} />
            <text x="361" y="60" textAnchor="middle" fill="#f8fafc" fontSize="13" fontFamily="monospace" fontWeight="700">AWS Elastic IP</text>
            <text x="361" y="80" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="sans-serif">EC2 Ubuntu · NodePort 30900</text>
          </g>

          <line x1="456" y1="70" x2="502" y2="70" stroke="#38bdf8" strokeWidth="2" />
          <polygon points="502,65 512,70 502,75" fill="#38bdf8" />

          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect Spring Cloud Gateway"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("gateway")}
            onKeyDown={(e) => onNodeKey(e, "gateway")}
          >
            <rect x="514" y="34" width="230" height="72" rx="8" fill="#142942" stroke={strokeFor("gateway", "#38bdf8")} strokeWidth={widthFor("gateway")} />
            <text x="629" y="60" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontFamily="monospace" fontWeight="700">Spring Cloud Gateway</text>
            <text x="629" y="80" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">:9000 · Routing, CORS &amp; JWT</text>
          </g>

          {/* CI/CD Box on top right */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect AWS CodePipeline CI/CD"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("cicd")}
            onKeyDown={(e) => onNodeKey(e, "cicd")}
          >
            <rect x="768" y="34" width="164" height="72" rx="8" fill="#1a1733" stroke={strokeFor("cicd", "#8b5cf6")} strokeWidth={widthFor("cicd")} />
            <text x="850" y="58" textAnchor="middle" fill="#ddd6fe" fontSize="12" fontFamily="monospace" fontWeight="700">AWS CodePipeline</text>
            <text x="850" y="76" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="sans-serif">CodeBuild → ECR</text>
            <text x="850" y="92" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">k3s rolling rollout</text>
          </g>

          {/* Connector down to k3s Cluster */}
          <line x1="629" y1="106" x2="629" y2="142" stroke="#38bdf8" strokeWidth="2" />
          <polygon points="624,142 629,152 634,142" fill="#38bdf8" />
          <line x1="850" y1="106" x2="850" y2="144" stroke="#8b5cf6" strokeWidth="1.5" strokeDasharray="4 4" />

          {/* k3s Cluster Container */}
          <rect x="28" y="154" width="904" height="140" rx="10" fill="#0f172a" stroke="#8b5cf6" strokeOpacity="0.45" strokeDasharray="5 4" />
          <text x="44" y="178" fill="#c4b5fd" fontSize="12" fontFamily="monospace" fontWeight="700">
            AWS EC2 · k3s KUBERNETES CLUSTER (ClusterIP INTERNAL ROUTING)
          </text>

          {[
            { id: "user-svc", label: "User Service", port: ":9001", route: "/auth/**", x: 44 },
            { id: "job-svc", label: "Job Service", port: ":9002", route: "/jobs/**", x: 222 },
            { id: "match-svc", label: "Matching Svc", port: ":9003", route: "/matches/**", x: 400 },
            { id: "broker-svc", label: "Broker Service", port: ":9004", route: "/brokers/**", x: 578 },
            { id: "notif-svc", label: "Notification", port: ":9005", route: "/notifications/**", x: 756 },
          ].map((svc) => (
            <g
              key={svc.id}
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${svc.label}`}
              className={styles.svgNodeGroup}
              onClick={() => setSelected(svc.id)}
              onKeyDown={(e) => onNodeKey(e, svc.id)}
            >
              <rect x={svc.x} y="196" width="160" height="80" rx="8" fill="#152238" stroke={strokeFor(svc.id)} strokeWidth={widthFor(svc.id)} />
              <text x={svc.x + 80} y="220" textAnchor="middle" fill="#f8fafc" fontSize="12.5" fontFamily="monospace" fontWeight="700">{svc.label}</text>
              <text x={svc.x + 80} y="240" textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontFamily="monospace">{svc.port}</text>
              <text x={svc.x + 80} y="260" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">{svc.route}</text>
            </g>
          ))}

          {/* Connection down to RDS */}
          <line x1="480" y1="294" x2="480" y2="332" stroke="#34d399" strokeWidth="2" />
          <polygon points="475,332 480,342 485,332" fill="#34d399" />

          {/* RDS Private Subnet */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect Amazon RDS PostgreSQL"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("rds")}
            onKeyDown={(e) => onNodeKey(e, "rds")}
          >
            <rect x="210" y="344" width="540" height="72" rx="8" fill="#0e2623" stroke={strokeFor("rds", "#34d399")} strokeWidth={widthFor("rds")} />
            <text x="480" y="372" textAnchor="middle" fill="#6ee7b7" fontSize="13.5" fontFamily="monospace" fontWeight="700">
              Amazon RDS PostgreSQL (VPC Private Subnet · :5432)
            </text>
            <text x="480" y="394" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="sans-serif">
              Relational schemas · Foreign-key constraints · Transaction isolation · Connection pooling
            </text>
          </g>
        </svg>
      </div>

      <ArchitectureInspector node={node} />
    </div>
  );
}

function SvgDiagramViewer({ src }) {
  const [svgHtml, setSvgHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [fitWidth, setFitWidth] = useState(true);
  const [zoom, setZoom] = useState(1);
  const viewportRef = useRef(null);

  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;
    setLoading(true);
    setError(false);

    fetch(src, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load SVG");
        return res.text();
      })
      .then((data) => {
        if (isMounted) {
          const cleanSvg = data
            .replace(/style="max-width: 2801\.17px;/, 'style="max-width: 100%; width: 100%; height: auto;')
            .replace(
              /<style xmlns="http:\/\/www\.w3\.org\/1999\/xhtml">/,
              '<style xmlns="http://www.w3.org/1999/xhtml">\nsvg { width: 100% !important; height: auto !important; max-width: 100% !important; display: block; }\n'
            );
          setSvgHtml(cleanSvg);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        console.error("SVG load error:", err);
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [src]);

  const handleZoomIn = () => {
    if (fitWidth) {
      setFitWidth(false);
      setZoom(1);
    } else {
      setZoom((z) => Math.min(Number((z + 0.25).toFixed(2)), 2.5));
    }
  };

  const handleZoomOut = () => {
    if (fitWidth) {
      setFitWidth(false);
      setZoom(0.75);
    } else {
      setZoom((z) => Math.max(Number((z - 0.25).toFixed(2)), 0.5));
    }
  };

  const handleFitWidth = () => {
    setFitWidth(true);
    setZoom(1);
    if (viewportRef.current) {
      viewportRef.current.scrollLeft = 0;
      viewportRef.current.scrollTop = 0;
    }
  };

  const handleResetZoom = () => {
    setFitWidth(false);
    setZoom(1);
    if (viewportRef.current) {
      viewportRef.current.scrollLeft = 0;
      viewportRef.current.scrollTop = 0;
    }
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0 || fitWidth) return;
    setIsPanning(true);
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: viewportRef.current?.scrollLeft || 0,
      scrollTop: viewportRef.current?.scrollTop || 0,
    };
  };

  const handleMouseMove = (e) => {
    if (!isPanning || !viewportRef.current) return;
    e.preventDefault();
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    viewportRef.current.scrollLeft = panStartRef.current.scrollLeft - dx;
    viewportRef.current.scrollTop = panStartRef.current.scrollTop - dy;
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  return (
    <div className={styles.diagramWrap}>
      <div className={styles.diagramToolbar}>
        <div className={styles.zoomControls}>
          <button
            type="button"
            className={`${styles.fitBtn} ${fitWidth ? styles.fitBtnActive : ""}`}
            onClick={handleFitWidth}
            title="Fit diagram to container width"
          >
            ⤢ Fit to Width
          </button>
          <button
            type="button"
            className={styles.toolBtn}
            onClick={handleZoomOut}
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            −
          </button>
          <button
            type="button"
            className={`${styles.fitBtn} ${!fitWidth && zoom === 1 ? styles.fitBtnActive : ""}`}
            onClick={handleResetZoom}
            title="100% natural resolution"
          >
            {fitWidth ? "Fit" : `${Math.round(zoom * 100)}%`}
          </button>
          <button
            type="button"
            className={styles.toolBtn}
            onClick={handleZoomIn}
            title="Zoom In"
            aria-label="Zoom In"
          >
            +
          </button>
        </div>

        <div className={styles.toolbarRight}>
          <span className={styles.diagramHint}>
            {fitWidth
              ? "Scaled to fit width · Click + or zoom to expand"
              : "Zoomed view · Drag or scroll to explore"}
          </span>
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.openRawBtn}
          >
            Open Raw SVG ↗
          </a>
        </div>
      </div>

      <div
        ref={viewportRef}
        className={`${styles.diagramViewport} ${fitWidth ? styles.viewportCentered : styles.viewportZoomed} ${!fitWidth ? styles.diagramViewportCanPan : ""} ${isPanning ? styles.diagramViewportPanning : ""}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {loading && (
          <div className={styles.loader}>
            <p>Loading System Architecture Diagram...</p>
          </div>
        )}

        {error && (
          <div className={styles.errorBox}>
            <p>Could not load diagram inline.</p>
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.openRawBtn}
            >
              Open Diagram Directly ↗
            </a>
          </div>
        )}

        {!loading && !error && (
          <div
            className={styles.svgScrollCanvas}
            style={
              fitWidth
                ? { width: "100%", maxWidth: "100%", margin: "0 auto", display: "block" }
                : { width: `${Math.round(zoom * 2800)}px`, minWidth: `${Math.round(zoom * 2800)}px`, margin: 0, display: "block" }
            }
            dangerouslySetInnerHTML={{ __html: svgHtml }}
          />
        )}
      </div>
    </div>
  );
}

function InteractiveCloudOpsSvg() {
  const [selected, setSelected] = useState("oidc");
  const node = CLOUDOPS_NODES[selected] || CLOUDOPS_NODES.oidc;
  const isSel = (id) => selected === id;
  const strokeFor = (id, base = "#475569") =>
    isSel(id) ? "#a78bfa" : node.connected?.includes(id) ? "#38bdf8" : base;
  const widthFor = (id) => (isSel(id) ? 2.5 : 1.5);

  const onNodeKey = (e, id) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected(id);
    }
  };

  return (
    <div className={styles.interactiveDiagramWrap}>
      <p className={styles.svgInteractiveHint}>
        Click any component in the CloudOps diagram to inspect OIDC federation, Trivy scanning, SSM deployment, and alert rules.
      </p>

      <div className={styles.inlineSvgContainer}>
        <svg
          viewBox="0 0 920 430"
          className={styles.inlineSvg}
          role="img"
          aria-label="Interactive CloudOps AWS Infrastructure and OIDC CI/CD Architecture Diagram"
        >
          <rect x="0" y="0" width="920" height="430" rx="14" fill="#0d1322" />

          {/* CI/CD Zone */}
          <rect x="24" y="24" width="872" height="122" rx="10" fill="#111a2e" stroke="#334155" strokeDasharray="5 4" />
          <text x="40" y="48" fill="#94a3b8" fontSize="12" fontFamily="monospace" fontWeight="700">
            CI/CD &amp; ZERO-SECRET AUTHENTICATION PLANE
          </text>

          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect GitHub Actions CI and Trivy Scan"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("github")}
            onKeyDown={(e) => onNodeKey(e, "github")}
          >
            <rect x="44" y="64" width="405" height="64" rx="8" fill="#17233b" stroke={strokeFor("github", "#f59e0b")} strokeWidth={widthFor("github")} />
            <text x="246" y="88" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700">
              GitHub Actions CI · Flake8 · Pytest · Docker · Trivy
            </text>
            <text x="246" y="108" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="sans-serif">
              Builds non-root UID 10001 image with advisory CVE report
            </text>
          </g>

          <line x1="449" y1="96" x2="487" y2="96" stroke="#64748b" strokeWidth="2" />
          <polygon points="487,91 497,96 487,101" fill="#64748b" />

          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect AWS IAM OIDC"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("oidc")}
            onKeyDown={(e) => onNodeKey(e, "oidc")}
          >
            <rect x="499" y="64" width="185" height="64" rx="8" fill="#132945" stroke={strokeFor("oidc", "#38bdf8")} strokeWidth={widthFor("oidc")} />
            <text x="591" y="88" textAnchor="middle" fill="#7dd3fc" fontSize="13" fontFamily="monospace" fontWeight="700">AWS IAM OIDC</text>
            <text x="591" y="108" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="sans-serif">AssumeRoleWithWebIdentity</text>
          </g>

          <line x1="684" y1="96" x2="722" y2="96" stroke="#64748b" strokeWidth="2" />
          <polygon points="722,91 732,96 722,101" fill="#64748b" />

          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect Amazon ECR"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("ecr")}
            onKeyDown={(e) => onNodeKey(e, "ecr")}
          >
            <rect x="734" y="64" width="142" height="64" rx="8" fill="#17233b" stroke={strokeFor("ecr", "#818cf8")} strokeWidth={widthFor("ecr")} />
            <text x="805" y="88" textAnchor="middle" fill="#c7d2fe" fontSize="13" fontFamily="monospace" fontWeight="700">Amazon ECR</text>
            <text x="805" y="108" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="sans-serif">:sha &amp; :previous</text>
          </g>

          {/* SSM Connector */}
          <line x1="591" y1="128" x2="591" y2="178" stroke="#38bdf8" strokeWidth="2" />
          <polygon points="586,178 591,188 596,178" fill="#38bdf8" />
          <text x="604" y="162" fill="#7dd3fc" fontSize="11" fontFamily="monospace">AWS SSM Run Command (SSH Port 22 Closed)</text>

          <line x1="805" y1="128" x2="805" y2="218" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="720" y="176" fill="#a5b4fc" fontSize="11" fontFamily="monospace">ECR Pull</text>

          {/* AWS VPC Runtime Zone */}
          <rect x="24" y="190" width="600" height="216" rx="10" fill="#0f1b2d" stroke="#38bdf8" strokeOpacity="0.45" />
          <text x="40" y="214" fill="#7dd3fc" fontSize="12" fontFamily="monospace" fontWeight="700">
            AWS VPC (ZERO-NAT DEV LAYOUT · TERRAFORM IAC · ~$32/MO SAVED)
          </text>

          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect FastAPI Runtime on EC2"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("fastapi")}
            onKeyDown={(e) => onNodeKey(e, "fastapi")}
          >
            <rect x="44" y="234" width="256" height="150" rx="8" fill="#152238" stroke={strokeFor("fastapi")} strokeWidth={widthFor("fastapi")} />
            <text x="172" y="258" textAnchor="middle" fill="#f8fafc" fontSize="13" fontFamily="monospace" fontWeight="700">EC2 Instance + Docker</text>
            <text x="172" y="280" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace">FastAPI · Non-Root UID 10001</text>
            <text x="172" y="304" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">/health (Liveness Probe)</text>
            <text x="172" y="324" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">/ready (503 when unready)</text>
            <text x="172" y="344" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">/metrics (RED Telemetry)</text>
            <text x="172" y="368" textAnchor="middle" fill="#4ade80" fontSize="11" fontFamily="sans-serif">Auto-rollback to :previous on fail</text>
          </g>

          <line x1="300" y1="308" x2="342" y2="308" stroke="#34d399" strokeWidth="2" />
          <polygon points="342,303 352,308 342,313" fill="#34d399" />

          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect Prometheus and Grafana Observability"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("observability")}
            onKeyDown={(e) => onNodeKey(e, "observability")}
          >
            <rect x="354" y="234" width="248" height="150" rx="8" fill="#0e2623" stroke={strokeFor("observability", "#34d399")} strokeWidth={widthFor("observability")} />
            <text x="478" y="258" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontFamily="monospace" fontWeight="700">Prometheus &amp; Grafana</text>
            <text x="478" y="282" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="sans-serif">Alert Rules Validated via Chaos:</text>
            <text x="478" y="306" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="monospace">• ServiceDown</text>
            <text x="478" y="326" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="monospace">• HighHttpErrorRate (&gt;5% 5xx)</text>
            <text x="478" y="346" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="monospace">• HighRequestLatencyP95 (&gt;500ms)</text>
            <text x="478" y="368" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="sans-serif">Excludes /metrics scrape traffic</text>
          </g>

          {/* Terraform IaC Box */}
          <rect x="648" y="190" width="248" height="216" rx="10" fill="#13192c" stroke="#8b5cf6" strokeOpacity="0.5" />
          <text x="664" y="214" fill="#c4b5fd" fontSize="12" fontFamily="monospace" fontWeight="700">TERRAFORM MODULES</text>
          <text x="664" y="246" fill="#e2e8f0" fontSize="12" fontFamily="monospace">├── module.vpc</text>
          <text x="664" y="272" fill="#e2e8f0" fontSize="12" fontFamily="monospace">├── module.security_groups</text>
          <text x="664" y="298" fill="#e2e8f0" fontSize="12" fontFamily="monospace">├── module.iam (OIDC/SSM)</text>
          <text x="664" y="324" fill="#e2e8f0" fontSize="12" fontFamily="monospace">├── module.ecr</text>
          <text x="664" y="350" fill="#e2e8f0" fontSize="12" fontFamily="monospace">├── module.ec2</text>
          <text x="664" y="382" fill="#94a3b8" fontSize="11" fontFamily="monospace">└── S3 + DynamoDB state lock</text>
        </svg>
      </div>

      <ArchitectureInspector node={node} />
    </div>
  );
}

function InteractiveDengueSvg() {
  const [selected, setSelected] = useState("split");
  const node = DENGUE_NODES[selected] || DENGUE_NODES.split;
  const isSel = (id) => selected === id;
  const strokeFor = (id, base = "#475569") =>
    isSel(id) ? "#a78bfa" : node.connected?.includes(id) ? "#38bdf8" : base;
  const widthFor = (id) => (isSel(id) ? 2.5 : 1.5);

  const onNodeKey = (e, id) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected(id);
    }
  };

  return (
    <div className={styles.interactiveDiagramWrap}>
      <p className={styles.svgInteractiveHint}>
        Click any MLOps pipeline stage to inspect preprocessing rules, chronological leakage prevention, model comparison, and MLflow provenance.
      </p>

      <div className={styles.inlineSvgContainer}>
        <svg
          viewBox="0 0 920 340"
          className={styles.inlineSvg}
          role="img"
          aria-label="Interactive Dengue Risk MLOps Pipeline Architecture Diagram"
        >
          <rect x="0" y="0" width="920" height="340" rx="14" fill="#0d1322" />

          <text x="28" y="38" fill="#6ee7b7" fontSize="12" fontFamily="monospace" fontWeight="700">
            DENGUE OUTBREAK RISK CLASSIFICATION - CHRONOLOGICAL MLOPS WORKFLOW
          </text>

          {/* Row 1 */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect Case and Weather Data Preprocessing"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("ingestion")}
            onKeyDown={(e) => onNodeKey(e, "ingestion")}
          >
            <rect x="28" y="60" width="195" height="86" rx="8" fill="#152238" stroke={strokeFor("ingestion")} strokeWidth={widthFor("ingestion")} />
            <text x="125" y="88" textAnchor="middle" fill="#f8fafc" fontSize="13" fontFamily="monospace" fontWeight="700">Case &amp; Weather Data</text>
            <text x="125" y="108" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="sans-serif">Pandas Preprocessing</text>
            <text x="125" y="126" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="sans-serif">Complete-weather filtering</text>
          </g>

          <line x1="223" y1="103" x2="255" y2="103" stroke="#64748b" strokeWidth="2" />
          <polygon points="255,98 265,103 255,108" fill="#64748b" />

          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect Chronological Split and Feature Engineering"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("split")}
            onKeyDown={(e) => onNodeKey(e, "split")}
          >
            <rect x="267" y="60" width="434" height="86" rx="8" fill="#142942" stroke={strokeFor("split", "#38bdf8")} strokeWidth={widthFor("split")} />
            <text x="484" y="88" textAnchor="middle" fill="#7dd3fc" fontSize="11.5" fontFamily="monospace" fontWeight="700">
              Chronological Split (70/15/15) &amp; Gap-Aware Features
            </text>
            <text x="484" y="108" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="sans-serif">
              Purges boundary-crossing targets · Rolling lags in 7-day segments
            </text>
            <text x="484" y="126" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="sans-serif">
              Train-only quantile thresholds &amp; ColumnTransformer
            </text>
          </g>

          <line x1="701" y1="103" x2="733" y2="103" stroke="#64748b" strokeWidth="2" />
          <polygon points="733,98 743,103 733,108" fill="#64748b" />

          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect Model Training"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("modeling")}
            onKeyDown={(e) => onNodeKey(e, "modeling")}
          >
            <rect x="745" y="60" width="147" height="86" rx="8" fill="#152238" stroke={strokeFor("modeling", "#8b5cf6")} strokeWidth={widthFor("modeling")} />
            <text x="818" y="88" textAnchor="middle" fill="#c4b5fd" fontSize="13" fontFamily="monospace" fontWeight="700">Model Training</text>
            <text x="818" y="108" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="sans-serif">LogReg · RF</text>
            <text x="818" y="126" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="sans-serif">XGBoost</text>
          </g>

          {/* Down arrow */}
          <line x1="818" y1="146" x2="818" y2="188" stroke="#34d399" strokeWidth="2" />
          <polygon points="813,188 818,198 823,188" fill="#34d399" />

          {/* Row 2 */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect Champion Evaluation and MLflow Provenance"
            className={styles.svgNodeGroup}
            onClick={() => setSelected("mlflow")}
            onKeyDown={(e) => onNodeKey(e, "mlflow")}
          >
            <rect x="28" y="200" width="864" height="106" rx="8" fill="#0e2623" stroke={strokeFor("mlflow", "#34d399")} strokeWidth={widthFor("mlflow")} />
            <text x="460" y="228" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontFamily="monospace" fontWeight="700">
              MLflow Experiment Tracking, Frozen Thresholds &amp; Champion Evaluation
            </text>
            <text x="460" y="254" textAnchor="middle" fill="#f8fafc" fontSize="12" fontFamily="monospace">
              XGBoost (v20260926T-8605deab) · HIGH-Risk Recall: 84.37% · Test Macro F1: 0.7888 · Val Macro F1: 0.7612
            </text>
            <text x="460" y="280" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
              Provenance Artifact: best_model_test.json · Reproducible run logs &amp; frozen thresholds
            </text>
          </g>
        </svg>
      </div>

      <ArchitectureInspector node={node} />
    </div>
  );
}

const MODAL_CONFIG = {
  "lanka-microjob": {
    badge: "Interactive System Architecture · Project 01",
    title: "Lanka MicroJob - Distributed Cloud Architecture",
    tabs: [
      { id: "diagram", label: "Interactive Diagram" },
      { id: "mermaid", label: "Full Mermaid SVG" },
      { id: "services", label: "Microservices (6)" },
      { id: "cicd", label: "CI/CD & Load Testing" },
    ],
  },
  "cloudops-platform": {
    badge: "Interactive Infrastructure Architecture · Project 02",
    title: "CloudOps Platform - AWS IaC, OIDC & Observability",
    tabs: [
      { id: "diagram", label: "Interactive Diagram" },
      { id: "services", label: "Terraform Modules (4)" },
      { id: "cicd", label: "CI/CD & Chaos Drills" },
    ],
  },
  "dengue-risk-mlops": {
    badge: "Interactive MLOps Pipeline · Project 03",
    title: "Dengue Risk MLOps - Chronological Pipeline & Tracking",
    tabs: [
      { id: "diagram", label: "Interactive Diagram" },
      { id: "services", label: "Stages & Provenance" },
    ],
  },
};

export default function ArchitectureModal({ isOpen, onClose, projectId = "lanka-microjob" }) {
  const [activeTab, setActiveTab] = useState("diagram");
  const normalizedId = MODAL_CONFIG[projectId] ? projectId : "lanka-microjob";
  const config = MODAL_CONFIG[normalizedId];

  useEffect(() => {
    setActiveTab("diagram");
  }, [normalizedId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className={styles.backdrop}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="arch-modal-title"
    >
      <div className={styles.modal}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerInfo}>
            <span className={styles.badge}>{config.badge}</span>
            <h2 id="arch-modal-title" className={styles.title}>
              {config.title}
            </h2>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className={styles.tabs} role="tablist">
          {config.tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body Content */}
        <div className={styles.body}>
          {normalizedId === "lanka-microjob" && (
            <>
              {activeTab === "diagram" && <InteractiveLankaSvg />}

              {activeTab === "mermaid" && (
                <SvgDiagramViewer src="/lanka-microjob-architecture.svg" />
              )}

              {activeTab === "services" && (
                <div className={styles.servicesGrid}>
                  {MICROSERVICES.map((svc) => (
                    <div key={svc.name} className={styles.serviceCard}>
                      <div className={styles.serviceHeader}>
                        <h3 className={styles.serviceTitle}>{svc.name}</h3>
                        <span className={styles.servicePort}>{svc.port}</span>
                      </div>
                      <ul className={styles.serviceBullets}>
                        {svc.bullets.map((b) => (
                          <li key={b} className={styles.serviceBullet}>
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "cicd" && (
                <div className={styles.cicdSection}>
                  <div className={styles.pipelineCard}>
                    <h3 className={styles.pipelineTitle}>System Request Flow</h3>
                    <div className={styles.stepsRow}>
                      <span className={styles.stepPill}>Vercel (React SPA)</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>AWS Elastic IP</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>AWS EC2 (k3s)</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>Spring Cloud Gateway (:9000)</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>5 Spring Boot Services</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>Amazon RDS PostgreSQL</span>
                    </div>
                  </div>

                  <div className={styles.pipelineCard}>
                    <h3 className={styles.pipelineTitle}>Automated AWS CI/CD Lifecycle</h3>
                    <div className={styles.stepsRow}>
                      <span className={styles.stepPill}>GitHub (main)</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>AWS CodePipeline</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>AWS CodeBuild (buildspec.yml)</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>Amazon ECR</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>k3s Rolling Update</span>
                    </div>
                  </div>

                  <div className={styles.k6Box}>
                    <div>
                      <h4 className={styles.k6Title}>k6 Mixed API Workload Validation</h4>
                      <p className={styles.diagramHint}>
                        Stress-tested under simulated high traffic with mixed read/write API endpoints
                      </p>
                    </div>
                    <div className={styles.k6Metrics}>
                      <span className={styles.k6MetricItem}>
                        <strong>100 VUs</strong> peak load
                      </span>
                      <span className={styles.k6MetricItem}>
                        <strong>0%</strong> failures
                      </span>
                      <span className={styles.k6MetricItem}>
                        <strong>~480 ms</strong> p95
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {normalizedId === "cloudops-platform" && (
            <>
              {activeTab === "diagram" && <InteractiveCloudOpsSvg />}

              {activeTab === "services" && (
                <div className={styles.servicesGrid}>
                  {CLOUDOPS_MODULES.map((mod) => (
                    <div key={mod.name} className={styles.serviceCard}>
                      <div className={styles.serviceHeader}>
                        <h3 className={styles.serviceTitle}>{mod.name}</h3>
                        <span className={styles.servicePort}>{mod.meta}</span>
                      </div>
                      <ul className={styles.serviceBullets}>
                        {mod.bullets.map((b) => (
                          <li key={b} className={styles.serviceBullet}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "cicd" && (
                <div className={styles.cicdSection}>
                  <div className={styles.pipelineCard}>
                    <h3 className={styles.pipelineTitle}>Keyless GitHub Actions OIDC → SSM Deployment</h3>
                    <div className={styles.stepsRow}>
                      <span className={styles.stepPill}>GitHub Push / PR</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>Flake8 &amp; Pytest</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>2-Stage Docker + Trivy</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>AWS OIDC → ECR (:sha)</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>SSM Run Command</span>
                      <span className={styles.stepArrow}>→</span>
                      <span className={styles.stepPill}>/health Check or :previous Rollback</span>
                    </div>
                  </div>

                  <div className={styles.servicesGrid}>
                    {CLOUDOPS_ALERTS.map((rule) => (
                      <div key={rule.name} className={styles.serviceCard}>
                        <div className={styles.serviceHeader}>
                          <h3 className={styles.serviceTitle}>{rule.name}</h3>
                          <span className={styles.servicePort}>{rule.endpoint}</span>
                        </div>
                        <ul className={styles.serviceBullets}>
                          {rule.bullets.map((b) => (
                            <li key={b} className={styles.serviceBullet}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {normalizedId === "dengue-risk-mlops" && (
            <>
              {activeTab === "diagram" && <InteractiveDengueSvg />}

              {activeTab === "services" && (
                <div className={styles.servicesGrid}>
                  {DENGUE_STAGES.map((stage) => (
                    <div key={stage.name} className={styles.serviceCard}>
                      <div className={styles.serviceHeader}>
                        <h3 className={styles.serviceTitle}>{stage.name}</h3>
                        <span className={styles.servicePort}>{stage.meta}</span>
                      </div>
                      <ul className={styles.serviceBullets}>
                        {stage.bullets.map((b) => (
                          <li key={b} className={styles.serviceBullet}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
