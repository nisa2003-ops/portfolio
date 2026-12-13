import { useState } from "react";
import { useHaptics } from "../../../hooks/useHaptics";
import { LANKA_NODES } from "./architectureSpecs";
import styles from "./LankaInteractiveArchitecture.module.css";

const LAYER_FILTERS = [
  { id: "all", label: "All Layers" },
  { id: "client-gateway", label: "Client & Gateway" },
  { id: "k8s", label: "Kubernetes (k3s)" },
  { id: "aws", label: "AWS Infrastructure" },
  { id: "cicd", label: "CI/CD & Testing" },
];

const MICROSERVICES = [
  { id: "user-svc", name: "User Service", port: ":9001", route: "/api/users/*" },
  { id: "job-svc", name: "Job Service", port: ":9002", route: "/api/jobs/*" },
  { id: "match-svc", name: "Matching Service", port: ":9003", route: "/api/match/*" },
  { id: "broker-svc", name: "Broker Service", port: ":9004", route: "/api/broker/*" },
  { id: "notif-svc", name: "Notification Svc", port: ":9005", route: "/api/notify/*" },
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

export default function LankaInteractiveArchitecture({ onExpandArchitecture }) {
  const [viewMode, setViewMode] = useState("topology");
  const [layerFilter, setLayerFilter] = useState("all");
  const [k8sSubView, setK8sSubView] = useState("pods");
  const [selectedId, setSelectedId] = useState("gateway");
  const { triggerTapHaptic } = useHaptics();

  const selectedNode = LANKA_NODES[selectedId] || LANKA_NODES.gateway;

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

  const isLayerVisible = (layers) =>
    layerFilter === "all" || layers.includes(layerFilter);

  return (
    <div className={styles.wrapper}>
      {/* Top Toolbar */}
      <div className={styles.topToolbar}>
        <div className={styles.viewTabs} role="tablist" aria-label="Lanka MicroJob architecture views">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "topology"}
            className={`${styles.viewTab} ${viewMode === "topology" ? styles.viewTabActive : ""}`}
            onClick={() => {
              triggerTapHaptic();
              setViewMode("topology");
            }}
          >
            Interactive Topology
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "k8s"}
            className={`${styles.viewTab} ${viewMode === "k8s" ? styles.viewTabActive : ""}`}
            onClick={() => {
              triggerTapHaptic();
              setViewMode("k8s");
            }}
          >
            k3s Workloads (kubectl)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "cicd"}
            className={`${styles.viewTab} ${viewMode === "cicd" ? styles.viewTabActive : ""}`}
            onClick={() => {
              triggerTapHaptic();
              setViewMode("cicd");
            }}
          >
            CI/CD &amp; k6 Flow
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
            Open Fullscreen Diagram ⤢
          </button>
        )}
      </div>

      {viewMode === "topology" && (
        <div className={styles.topologyBody}>
          {/* Layer Isolation Filter Bar + Legend */}
          <div className={styles.controlsRow}>
            <div className={styles.layerPills} role="group" aria-label="Isolate infrastructure layer">
              {LAYER_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={layerFilter === f.id}
                  className={`${styles.layerBtn} ${layerFilter === f.id ? styles.layerBtnActive : ""}`}
                  onClick={() => {
                    triggerTapHaptic();
                    setLayerFilter(f.id);
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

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
            {/* Interactive Diagram Canvas */}
            <div className={styles.diagramCanvas}>
              {/* Layer 1: Client & Public AWS Ingress */}
              {isLayerVisible(["client-gateway", "aws", "cicd"]) && (
                <div className={styles.layerGroup}>
                  <div className={styles.layerHeader}>
                    <span>Client Ingress &amp; Public AWS Entrypoint</span>
                    <span className={styles.layerSub}>HTTPS REST + Load Testing</span>
                  </div>
                  <div className={styles.tierRow3}>
                    <button
                      type="button"
                      aria-pressed={selectedId === "client"}
                      onClick={() => handleSelectNode("client")}
                      className={`${styles.nodeCard} ${getNodeStateClass("client")}`}
                    >
                      <span className={styles.nodeKind}>Client SPA</span>
                      <strong className={styles.nodeTitle}>React Frontend</strong>
                      <span className={styles.nodeSub}>Vercel Edge · HTTPS</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={selectedId === "k6"}
                      onClick={() => handleSelectNode("k6")}
                      className={`${styles.nodeCard} ${getNodeStateClass("k6")}`}
                    >
                      <span className={styles.nodeKind}>Load Testing</span>
                      <strong className={styles.nodeTitle}>k6 Workload</strong>
                      <span className={styles.nodeSub}>100 Peak VUs · 0% Errors</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={selectedId === "ingress"}
                      onClick={() => handleSelectNode("ingress")}
                      className={`${styles.nodeCard} ${getNodeStateClass("ingress")}`}
                    >
                      <span className={styles.nodeKind}>AWS Compute</span>
                      <strong className={styles.nodeTitle}>Elastic IP → EC2</strong>
                      <span className={styles.nodeSub}>Ubuntu · NodePort 30900</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Layer 2: Self-Managed k3s Cluster on EC2 */}
              {isLayerVisible(["client-gateway", "k8s", "aws"]) && (
                <div className={`${styles.layerGroup} ${styles.k8sLayerBox}`}>
                  <div className={styles.layerHeader}>
                    <span>Self-Managed k3s Kubernetes Cluster (AWS EC2)</span>
                    <span className={styles.layerSub}>6 Spring Boot Services · ClusterIP &amp; NodePort</span>
                  </div>

                  {/* Gateway Node */}
                  <button
                    type="button"
                    aria-pressed={selectedId === "gateway"}
                    onClick={() => handleSelectNode("gateway")}
                    className={`${styles.nodeCard} ${styles.gatewayFullCard} ${getNodeStateClass("gateway")}`}
                  >
                    <div className={styles.gatewayTop}>
                      <div>
                        <span className={styles.nodeKind}>API Gateway · NodePort 30900</span>
                        <strong className={styles.nodeTitle}>Spring Cloud Gateway (:9000)</strong>
                      </div>
                      <span className={styles.nodeMetaChip}>CORS · JWT Propagation · /api/*</span>
                    </div>
                  </button>

                  <div className={styles.flowDivider} aria-hidden="true">
                    <span>ClusterIP Internal Service Routing (10.43.x.x)</span>
                  </div>

                  {/* 5 Domain Microservices */}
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
              )}

              {/* Layer 3: AWS Private Data & CI/CD Pipeline */}
              {isLayerVisible(["aws", "cicd"]) && (
                <div className={styles.bottomLayersSplit}>
                  {isLayerVisible(["aws"]) && (
                    <div className={`${styles.layerGroup} ${styles.rdsLayerBox}`}>
                      <div className={styles.layerHeader}>
                        <span>AWS VPC Private Subnet</span>
                        <span className={styles.layerSub}>Data Persistence</span>
                      </div>
                      <button
                        type="button"
                        aria-pressed={selectedId === "rds"}
                        onClick={() => handleSelectNode("rds")}
                        className={`${styles.nodeCard} ${getNodeStateClass("rds")}`}
                      >
                        <span className={styles.nodeKind}>Managed Database · :5432</span>
                        <strong className={styles.nodeTitle}>Amazon RDS PostgreSQL</strong>
                        <span className={styles.nodeSub}>Connection pools · FK integrity</span>
                      </button>
                    </div>
                  )}

                  {isLayerVisible(["aws", "cicd"]) && (
                    <div className={`${styles.layerGroup} ${styles.cicdLayerBox}`}>
                      <div className={styles.layerHeader}>
                        <span>Automated CI/CD Delivery</span>
                        <span className={styles.layerSub}>GitHub → ECR → k3s</span>
                      </div>
                      <div className={styles.cicdPair}>
                        <button
                          type="button"
                          aria-pressed={selectedId === "cicd"}
                          onClick={() => handleSelectNode("cicd")}
                          className={`${styles.nodeCard} ${getNodeStateClass("cicd")}`}
                        >
                          <span className={styles.nodeKind}>Pipeline</span>
                          <strong className={styles.nodeTitle}>CodePipeline &amp; CodeBuild</strong>
                          <span className={styles.nodeSub}>Maven tests · buildspec.yml</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={selectedId === "ecr"}
                          onClick={() => handleSelectNode("ecr")}
                          className={`${styles.nodeCard} ${getNodeStateClass("ecr")}`}
                        >
                          <span className={styles.nodeKind}>Registry</span>
                          <strong className={styles.nodeTitle}>Amazon ECR</strong>
                          <span className={styles.nodeSub}>Docker images → k3s pull</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right / Bottom Component Inspector Panel */}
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

      {viewMode === "k8s" && (
        <div className={styles.terminalBox}>
          <div className={styles.terminalTop}>
            <code className={styles.terminalCmd}>
              {k8sSubView === "pods" ? "ubuntu@aws-ec2:~$ kubectl get pods -n default" : "ubuntu@aws-ec2:~$ kubectl get svc -n default"}
            </code>
            <div className={styles.subToggle}>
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
                Services
              </button>
            </div>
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
        </div>
      )}

      {viewMode === "cicd" && (
        <div className={styles.cicdPanel}>
          <div className={styles.pipelineStrip}>
            <div className={styles.pipeStage}>
              <span className={styles.pipeTag}>1. Source</span>
              <strong>GitHub Webhook</strong>
              <span>Push to main branch</span>
            </div>
            <span className={styles.pipeArrow} aria-hidden="true">→</span>
            <div className={styles.pipeStage}>
              <span className={styles.pipeTag}>2. Pipeline</span>
              <strong>AWS CodePipeline</strong>
              <span>Orchestrates stages</span>
            </div>
            <span className={styles.pipeArrow} aria-hidden="true">→</span>
            <div className={styles.pipeStage}>
              <span className={styles.pipeTag}>3. Build</span>
              <strong>AWS CodeBuild</strong>
              <span>Maven tests &amp; Docker (buildspec.yml)</span>
            </div>
            <span className={styles.pipeArrow} aria-hidden="true">→</span>
            <div className={styles.pipeStage}>
              <span className={styles.pipeTag}>4. Registry</span>
              <strong>Amazon ECR</strong>
              <span>Stores service images</span>
            </div>
            <span className={styles.pipeArrow} aria-hidden="true">→</span>
            <div className={styles.pipeStage}>
              <span className={styles.pipeTag}>5. Deploy</span>
              <strong>k3s on AWS EC2</strong>
              <span>Rolling pod rollout</span>
            </div>
          </div>

          <div className={styles.k6Banner}>
            <strong>k6 Verification Target:</strong> <code>api-gateway:30900</code> · 100 Peak VUs · 48,210 checked requests · 0.00% HTTP errors · ~480 ms p95
          </div>
        </div>
      )}
    </div>
  );
}
