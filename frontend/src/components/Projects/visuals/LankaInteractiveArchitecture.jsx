import { useState } from "react";
import { useHaptics } from "../../../hooks/useHaptics";
import { LANKA_NODES } from "./architectureSpecs";
import styles from "./LankaInteractiveArchitecture.module.css";

const MICROSERVICES = [
  { id: "user-svc", name: "User Service", port: ":9001", route: "/auth/**" },
  { id: "job-svc", name: "Job Service", port: ":9002", route: "/jobs/** · /applications/**" },
  { id: "match-svc", name: "Matching Service", port: ":9003", route: "/matches/**" },
  { id: "broker-svc", name: "Broker Service", port: ":9004", route: "/brokers/**" },
  { id: "notif-svc", name: "Notification Svc", port: ":9005", route: "/notifications/**" },
];

const REAL_PODS = [
  { name: "api-gateway-775448cd76-mtdlv", ready: "1/1", status: "Running", port: ":9000" },
  { name: "user-service-86f699c989-vb5ql", ready: "1/1", status: "Running", port: ":9001" },
  { name: "job-service-5c58964cbd-nzq4j", ready: "1/1", status: "Running", port: ":9002" },
  { name: "matching-service-694dd56fcb-8lb54", ready: "1/1", status: "Running", port: ":9003" },
  { name: "broker-service-755d56dd4-hpkl4", ready: "1/1", status: "Running", port: ":9004" },
  { name: "notification-service-6f7d5695d4-v279s", ready: "1/1", status: "Running", port: ":9005" },
  { name: "postgres-788d665cd9-8m78h", ready: "1/1", status: "Running", port: ":5432" },
  { name: "frontend-8688cf4f7d-km7f4", ready: "1/1", status: "Running", port: ":80" },
];

const REAL_SERVICES = [
  { name: "api-gateway", type: "NodePort", clusterIp: "10.43.57.81", ports: "9000:30900/TCP" },
  { name: "user-service", type: "ClusterIP", clusterIp: "10.43.222.127", ports: "9001/TCP" },
  { name: "job-service", type: "ClusterIP", clusterIp: "10.43.200.132", ports: "9002/TCP" },
  { name: "matching-service", type: "ClusterIP", clusterIp: "10.43.96.184", ports: "9003/TCP" },
  { name: "broker-service", type: "ClusterIP", clusterIp: "10.43.77.201", ports: "9004/TCP" },
  { name: "notification-service", type: "ClusterIP", clusterIp: "10.43.10.249", ports: "9005/TCP" },
  { name: "postgres", type: "ClusterIP", clusterIp: "10.43.200.231", ports: "5432/TCP" },
  { name: "frontend", type: "NodePort", clusterIp: "10.43.204.0", ports: "80:30300/TCP" },
];

const CICD_STAGES = [
  {
    id: "source",
    tag: "1. Source",
    title: "GitHub Repository",
    sub: "Push to main triggers CI/CD",
    detail:
      "Webhook events from main trigger automated build pipelines across all six Java 21 Spring Boot services and the React 18 Vite frontend.",
  },
  {
    id: "pipeline",
    tag: "2. Pipeline & Build",
    title: "CodePipeline · CodeBuild · CI",
    sub: "Maven tests & JAR packaging",
    detail:
      "Executes deterministic JUnit 5 / MockMvc suites with H2 test databases, compiles production JARs, and builds the Vite frontend (complemented by ci/github-actions.yml and Jenkinsfile SonarQube checks).",
  },
  {
    id: "docker",
    tag: "3. Containers",
    title: "Docker Image Build",
    sub: "Multi-service images tagged by SHA",
    detail:
      "Packages each microservice Dockerfile plus the nginx frontend static bundle into versioned container images matching deploy-k3s.sh image tags.",
  },
  {
    id: "ecr",
    tag: "4. Registry",
    title: "Amazon ECR",
    sub: "ap-southeast-2 private registry",
    detail:
      "Pushes service container images to private ECR repositories and refreshes short-lived Kubernetes docker-registry pull secrets before cluster rollout.",
  },
  {
    id: "deploy",
    tag: "5. k3s Rollout",
    title: "deploy-k3s.sh on EC2",
    sub: "kubectl set image & rollout status",
    detail:
      "Updates deployments on self-managed Ubuntu EC2 k3s (`KUBECONFIG=/etc/rancher/k3s/k3s.yaml`) and waits for `/actuator/health` liveness & readiness checks across all pods.",
  },
  {
    id: "verify",
    tag: "6. Verify",
    title: "Health & k6 Load Check",
    sub: "100 VUs · 10,596 reqs · ~437 ms p95",
    detail:
      "Verifies pod health (`8/8 Running`) and gateway ingress stability via `api-gateway:30900` using Grafana k6 mixed-workload testing.",
  },
];

export default function LankaInteractiveArchitecture({ onExpandArchitecture }) {
  const [viewMode, setViewMode] = useState("app");
  const [k8sSubView, setK8sSubView] = useState("pods");
  const [showKubectlTable, setShowKubectlTable] = useState(false);
  const [selectedId, setSelectedId] = useState("gateway");
  const [selectedCicdId, setSelectedCicdId] = useState("deploy");
  const { triggerTapHaptic } = useHaptics();

  const selectedNode = LANKA_NODES[selectedId] || LANKA_NODES.gateway;
  const activeCicdStage = CICD_STAGES.find((s) => s.id === selectedCicdId) || CICD_STAGES[0];

  const handleSelectNode = (id) => {
    if (!LANKA_NODES[id]) return;
    triggerTapHaptic();
    setSelectedId(id);
  };

  const getNodeStateClass = (id) => {
    if (selectedId === id) return styles.nodeSelected;
    if (selectedNode.upstream?.includes(id)) return styles.nodeUpstream;
    if (selectedNode.downstream?.includes(id)) return styles.nodeDownstream;
    return styles.nodeDimmed;
  };

  const switchView = (mode, defaultNode) => {
    triggerTapHaptic();
    setViewMode(mode);
    if (defaultNode) setSelectedId(defaultNode);
  };

  return (
    <div className={styles.wrapper}>
      {/* View Switcher Toolbar */}
      <div className={styles.topToolbar}>
        <div className={styles.viewTabs} role="tablist" aria-label="Lanka MicroJob architecture views">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "app"}
            className={`${styles.viewTab} ${viewMode === "app" ? styles.viewTabActive : ""}`}
            onClick={() => switchView("app", "gateway")}
          >
            1. Application Architecture
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "infra"}
            className={`${styles.viewTab} ${viewMode === "infra" ? styles.viewTabActive : ""}`}
            onClick={() => switchView("infra", "ingress")}
          >
            2. Kubernetes &amp; AWS Infrastructure
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "cicd"}
            className={`${styles.viewTab} ${viewMode === "cicd" ? styles.viewTabActive : ""}`}
            onClick={() => switchView("cicd")}
          >
            3. CI/CD Pipeline
          </button>
        </div>

        {onExpandArchitecture && (
          <button
            type="button"
            className={styles.fullscreenBtn}
            onClick={() => {
              triggerTapHaptic();
              onExpandArchitecture();
            }}
          >
            Fullscreen Explorer ⤢
          </button>
        )}
      </div>

      {/* VIEW 1 & VIEW 2: SPLIT INTERACTIVE CANVAS + INSPECTOR */}
      {(viewMode === "app" || viewMode === "infra") && (
        <div className={styles.topologyBody}>
          <div className={styles.controlsRow}>
            <span className={styles.legendItem} style={{ color: "#94a3b8" }}>
              {viewMode === "app"
                ? "Click any component to trace REST routing, synchronous internal calls & PostgreSQL writes"
                : "Click infrastructure layers to inspect EC2 hosting, k3s NodePort/ClusterIP, Amazon ECR & RDS"}
            </span>

            <div className={styles.legendRow} aria-label="Architecture diagram legend">
              <span className={styles.legendItem}>
                <span className={`${styles.legendDot} ${styles.dotSelected}`} /> Selected
              </span>
              <span className={styles.legendItem}>
                <span className={`${styles.legendDot} ${styles.dotUpstream}`} /> Upstream
              </span>
              <span className={styles.legendItem}>
                <span className={`${styles.legendDot} ${styles.dotDownstream}`} /> Downstream
              </span>
            </div>
          </div>

          <div className={styles.splitGrid}>
            <div className={styles.diagramCanvas}>
              {viewMode === "app" ? (
                <>
                  {/* Client & Gateway */}
                  <div className={styles.layerGroup}>
                    <div className={styles.layerHeader}>
                      <span>Browser Client &amp; Centralized Edge</span>
                      <span className={styles.layerSub}>Single Ingress · CORS &amp; JWT Forwarding</span>
                    </div>
                    <div className={styles.cicdPair}>
                      <button
                        type="button"
                        aria-pressed={selectedId === "client"}
                        onClick={() => handleSelectNode("client")}
                        className={`${styles.nodeCard} ${getNodeStateClass("client")}`}
                      >
                        <span className={styles.nodeKind}>Client SPA</span>
                        <strong className={styles.nodeTitle}>React 18 Frontend (Vercel)</strong>
                        <span className={styles.nodeSub}>Worker · Employer · Broker · Admin UI</span>
                      </button>

                      <button
                        type="button"
                        aria-pressed={selectedId === "gateway"}
                        onClick={() => handleSelectNode("gateway")}
                        className={`${styles.nodeCard} ${getNodeStateClass("gateway")}`}
                      >
                        <span className={styles.nodeKind}>API Gateway · :9000</span>
                        <strong className={styles.nodeTitle}>Spring Cloud Gateway</strong>
                        <span className={styles.nodeSub}>Routes 6 domain prefixes · OpenAPI proxy</span>
                      </button>
                    </div>
                  </div>

                  {/* 5 Domain Microservices */}
                  <div className={`${styles.layerGroup} ${styles.k8sLayerBox}`}>
                    <div className={styles.layerHeader}>
                      <span>Spring Boot Microservices (:9001–:9005)</span>
                      <span className={styles.layerSub}>RestClient · Shared JWT_SECRET</span>
                    </div>
                    <div className={styles.microservicesGrid}>
                      {MICROSERVICES.map((svc) => (
                        <button
                          key={svc.id}
                          type="button"
                          aria-pressed={selectedId === svc.id}
                          onClick={() => handleSelectNode(svc.id)}
                          className={`${styles.nodeCard} ${styles.svcNodeCard} ${getNodeStateClass(svc.id)}`}
                        >
                          <div className={styles.svcTopRow}>
                            <strong className={styles.svcTitle}>{svc.name}</strong>
                            <span className={styles.svcPort}>{svc.port}</span>
                          </div>
                          <span className={styles.svcRoute}>{svc.route}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* PostgreSQL */}
                  <div className={`${styles.layerGroup} ${styles.rdsLayerBox}`}>
                    <div className={styles.layerHeader}>
                      <span>Shared Relational Persistence Layer</span>
                      <span className={styles.layerSub}>Isolated Service Repositories · JPA</span>
                    </div>
                    <button
                      type="button"
                      aria-pressed={selectedId === "rds"}
                      onClick={() => handleSelectNode("rds")}
                      className={`${styles.nodeCard} ${getNodeStateClass("rds")}`}
                    >
                      <span className={styles.nodeKind}>PostgreSQL 16 · :5432</span>
                      <strong className={styles.nodeTitle}>Amazon RDS PostgreSQL (`lanka_microjob`)</strong>
                      <span className={styles.nodeSub}>Shared DB instance · Separate service tables &amp; constraints</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* AWS Public Entry + ECR */}
                  <div className={styles.layerGroup}>
                    <div className={styles.layerHeader}>
                      <span>AWS Cloud Compute &amp; Container Registry (ap-southeast-2)</span>
                      <span className={styles.layerSub}>Single-Node EC2 · Elastic IP</span>
                    </div>
                    <div className={styles.cicdPair}>
                      <button
                        type="button"
                        aria-pressed={selectedId === "ingress"}
                        onClick={() => handleSelectNode("ingress")}
                        className={`${styles.nodeCard} ${getNodeStateClass("ingress")}`}
                      >
                        <span className={styles.nodeKind}>Static Entrypoint</span>
                        <strong className={styles.nodeTitle}>Elastic IP + Ubuntu EC2</strong>
                        <span className={styles.nodeSub}>Hosts k3s cluster · NodePorts 30900 &amp; 30300</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={selectedId === "ecr"}
                        onClick={() => handleSelectNode("ecr")}
                        className={`${styles.nodeCard} ${getNodeStateClass("ecr")}`}
                      >
                        <span className={styles.nodeKind}>Image Registry</span>
                        <strong className={styles.nodeTitle}>Amazon ECR Repositories</strong>
                        <span className={styles.nodeSub}>7 tagged service/frontend images pulled by k3s</span>
                      </button>
                    </div>
                  </div>

                  {/* k3s Cluster Box */}
                  <div className={`${styles.layerGroup} ${styles.k8sLayerBox}`}>
                    <div className={styles.layerHeader}>
                      <span>Self-Managed k3s Cluster on EC2</span>
                      <span className={styles.layerSub}>Deployments · ConfigMap &amp; Secrets · /actuator/health</span>
                    </div>
                    <button
                      type="button"
                      aria-pressed={selectedId === "gateway"}
                      onClick={() => handleSelectNode("gateway")}
                      className={`${styles.nodeCard} ${styles.gatewayFullCard} ${getNodeStateClass("gateway")}`}
                    >
                      <div className={styles.gatewayTop}>
                        <div>
                          <span className={styles.nodeKind}>k3s Ingress · NodePort 30900</span>
                          <strong className={styles.nodeTitle}>api-gateway Deployment → Internal ClusterIP DNS (10.43.x.x)</strong>
                        </div>
                        <span className={styles.nodeMetaChip}>6 Java Pods + Frontend + DB</span>
                      </div>
                    </button>

                    <div className={styles.cicdPair}>
                      <button
                        type="button"
                        aria-pressed={selectedId === "cicd"}
                        onClick={() => handleSelectNode("cicd")}
                        className={`${styles.nodeCard} ${getNodeStateClass("cicd")}`}
                      >
                        <span className={styles.nodeKind}>Delivery Automation</span>
                        <strong className={styles.nodeTitle}>CodePipeline → CodeBuild → k3s</strong>
                        <span className={styles.nodeSub}>deploy-k3s.sh image rollout</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={selectedId === "rds"}
                        onClick={() => handleSelectNode("rds")}
                        className={`${styles.nodeCard} ${getNodeStateClass("rds")}`}
                      >
                        <span className={styles.nodeKind}>VPC Data Tier</span>
                        <strong className={styles.nodeTitle}>Amazon RDS PostgreSQL</strong>
                        <span className={styles.nodeSub}>Private RDS endpoint + 1Gi local k8s PVC fallback</span>
                      </button>
                    </div>
                  </div>

                  {/* Expandable Live kubectl Snapshot */}
                  <div className={styles.terminalBox}>
                    <div className={styles.terminalTop}>
                      <code className={styles.terminalCmd}>
                        {k8sSubView === "pods"
                          ? "ubuntu@aws-ec2:~$ kubectl get pods -n default (8/8 Running)"
                          : "ubuntu@aws-ec2:~$ kubectl get svc -n default"}
                      </code>
                      <div className={styles.subToggle}>
                        <button
                          type="button"
                          className={styles.subBtn}
                          onClick={() => {
                            triggerTapHaptic();
                            setShowKubectlTable((v) => !v);
                          }}
                        >
                          {showKubectlTable ? "Hide kubectl Output −" : "Inspect kubectl Workloads +"}
                        </button>
                      </div>
                    </div>

                    {showKubectlTable && (
                      <>
                        <div className={styles.subToggle} style={{ marginTop: "0.5rem" }}>
                          <button
                            type="button"
                            className={`${styles.subBtn} ${k8sSubView === "pods" ? styles.subBtnActive : ""}`}
                            onClick={() => {
                              triggerTapHaptic();
                              setK8sSubView("pods");
                            }}
                          >
                            Pods (8/8)
                          </button>
                          <button
                            type="button"
                            className={`${styles.subBtn} ${k8sSubView === "services" ? styles.subBtnActive : ""}`}
                            onClick={() => {
                              triggerTapHaptic();
                              setK8sSubView("services");
                            }}
                          >
                            Services (ClusterIP / NodePort)
                          </button>
                        </div>
                        <div className={styles.tableWrap}>
                          {k8sSubView === "pods" ? (
                            <table className={styles.k8sTable}>
                              <thead>
                                <tr>
                                  <th>NAME</th>
                                  <th>READY</th>
                                  <th>STATUS</th>
                                  <th>PORT</th>
                                </tr>
                              </thead>
                              <tbody>
                                {REAL_PODS.map((p) => (
                                  <tr key={p.name}>
                                    <td>{p.name}</td>
                                    <td>{p.ready}</td>
                                    <td className={styles.statusOk}>{p.status}</td>
                                    <td>{p.port}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          ) : (
                            <table className={styles.k8sTable}>
                              <thead>
                                <tr>
                                  <th>NAME</th>
                                  <th>TYPE</th>
                                  <th>CLUSTER-IP</th>
                                  <th>PORT(S)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {REAL_SERVICES.map((s) => (
                                  <tr key={s.name}>
                                    <td>{s.name}</td>
                                    <td>{s.type}</td>
                                    <td>{s.clusterIp}</td>
                                    <td>{s.ports}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Component Inspector Panel */}
            <aside className={styles.inspectorPanel} aria-label="Selected component specification">
              <div className={styles.inspectorHeader}>
                <span className={styles.inspectorEyebrow}>Component Inspector</span>
                <span className={styles.inspectorBadge}>{selectedNode.meta}</span>
              </div>

              <h3 className={styles.inspectorTitle}>{selectedNode.title}</h3>

              <div className={styles.inspectorSection}>
                <span className={styles.inspectorLabel}>Responsibility</span>
                <p className={styles.inspectorText}>{selectedNode.responsibility || selectedNode.detail}</p>
              </div>

              <div className={styles.inspectorSection}>
                <span className={styles.inspectorLabel}>Technology</span>
                <p className={styles.inspectorMono}>{selectedNode.technology}</p>
              </div>

              <div className={styles.inspectorSection}>
                <span className={styles.inspectorLabel}>Request / Data Flow</span>
                <div className={styles.flowBox}>
                  <div><strong>In:</strong> {selectedNode.flowIn}</div>
                  <div><strong>Out:</strong> {selectedNode.flowOut}</div>
                </div>
              </div>

              <div className={styles.inspectorSection}>
                <span className={styles.inspectorLabel}>Dependencies (Click to Trace)</span>
                <div className={styles.depGroups}>
                  {selectedNode.upstream?.length > 0 && (
                    <div className={styles.depRow}>
                      <span className={styles.depDirUp}>Upstream:</span>
                      {selectedNode.upstream.map((depId) => (
                        <button
                          key={depId}
                          type="button"
                          className={styles.depChipUp}
                          onClick={() => handleSelectNode(depId)}
                        >
                          {LANKA_NODES[depId]?.title || depId}
                        </button>
                      ))}
                    </div>
                  )}
                  {selectedNode.downstream?.length > 0 && (
                    <div className={styles.depRow}>
                      <span className={styles.depDirDown}>Downstream:</span>
                      {selectedNode.downstream.map((depId) => (
                        <button
                          key={depId}
                          type="button"
                          className={styles.depChipDown}
                          onClick={() => handleSelectNode(depId)}
                        >
                          {LANKA_NODES[depId]?.title || depId}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {selectedNode.config && (
                <div className={styles.inspectorSection}>
                  <span className={styles.inspectorLabel}>Configuration Details</span>
                  <p className={styles.inspectorText}>{selectedNode.config}</p>
                </div>
              )}
            </aside>
          </div>
        </div>
      )}

      {/* VIEW 3: CI/CD PIPELINE */}
      {viewMode === "cicd" && (
        <div className={styles.cicdPanel}>
          <div className={styles.pipelineStrip}>
            {CICD_STAGES.map((st, idx) => (
              <div key={st.id} style={{ display: "contents" }}>
                <button
                  type="button"
                  onClick={() => {
                    triggerTapHaptic();
                    setSelectedCicdId(st.id);
                  }}
                  className={`${styles.pipeStage} ${selectedCicdId === st.id ? styles.nodeSelected : ""}`}
                  style={{ cursor: "pointer", textAlign: "left" }}
                >
                  <span className={styles.pipeTag}>{st.tag}</span>
                  <strong>{st.title}</strong>
                  <span>{st.sub}</span>
                </button>
                {idx < CICD_STAGES.length - 1 && (
                  <span className={styles.pipeArrow} aria-hidden="true">→</span>
                )}
              </div>
            ))}
          </div>

          <div className={styles.inspectorPanel} aria-live="polite">
            <div className={styles.inspectorHeader}>
              <span className={styles.inspectorEyebrow}>Stage Breakdown · {activeCicdStage.tag}</span>
              <span className={styles.inspectorBadge}>{activeCicdStage.sub}</span>
            </div>
            <h3 className={styles.inspectorTitle}>{activeCicdStage.title}</h3>
            <p className={styles.inspectorText}>{activeCicdStage.detail}</p>
          </div>

          <div className={styles.k6Banner}>
            <strong>Post-Deploy Validation Target:</strong> <code>api-gateway:30900</code> · 100 Peak VUs · 10,596 HTTP Requests · 0.00% Failures · ~437 ms p95
          </div>
        </div>
      )}
    </div>
  );
}
