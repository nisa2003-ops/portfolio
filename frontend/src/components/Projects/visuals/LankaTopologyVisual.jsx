import { useState } from "react";
import { useHaptics } from "../../../hooks/useHaptics";
import { LANKA_NODES } from "./architectureSpecs";
import ArchitectureInspector from "./ArchitectureInspector";
import styles from "./visuals.module.css";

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

const MICROSERVICE_NODES = [
  { id: "user-svc", name: "User Service", port: ":9001", route: "/api/users/*" },
  { id: "job-svc", name: "Job Service", port: ":9002", route: "/api/jobs/*" },
  { id: "match-svc", name: "Matching Service", port: ":9003", route: "/api/match/*" },
  { id: "broker-svc", name: "Broker Service", port: ":9004", route: "/api/broker/*" },
  { id: "notif-svc", name: "Notification Svc", port: ":9005", route: "/api/notify/*" },
];

export default function LankaTopologyVisual({ onExpandArchitecture }) {
  const [activeTab, setActiveTab] = useState("topology");
  const [k8sSubView, setK8sSubView] = useState("pods");
  const [selectedNode, setSelectedNode] = useState("gateway");
  const { triggerTapHaptic } = useHaptics();

  const inspector = LANKA_NODES[selectedNode] || LANKA_NODES.gateway;
  const isConnected = (id) => inspector.connected?.includes(id);

  const handleNodeSelect = (nodeId) => {
    triggerTapHaptic();
    setSelectedNode(nodeId);
  };

  return (
    <div className={styles.terminalCard}>
      {/* Top Bar */}
      <div className={styles.terminalHeader}>
        <div className={styles.windowControls}>
          <span className={styles.terminalTitle}>lanka-microjob · Interactive Architecture</span>
        </div>

        <div className={styles.headerActionsGroup}>
          <div className={styles.terminalTabs} role="tablist" aria-label="Lanka MicroJob views">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "topology"}
              className={`${styles.tabBtn} ${activeTab === "topology" ? styles.tabBtnActive : ""}`}
              onClick={() => {
                triggerTapHaptic();
                setActiveTab("topology");
              }}
            >
              Architecture
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "pods"}
              className={`${styles.tabBtn} ${activeTab === "pods" ? styles.tabBtnActive : ""}`}
              onClick={() => {
                triggerTapHaptic();
                setActiveTab("pods");
              }}
            >
              k3s Cluster
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "cicd"}
              className={`${styles.tabBtn} ${activeTab === "cicd" ? styles.tabBtnActive : ""}`}
              onClick={() => {
                triggerTapHaptic();
                setActiveTab("cicd");
              }}
            >
              CI/CD &amp; k6
            </button>
          </div>

          {onExpandArchitecture && (
            <button
              type="button"
              className={styles.expandDiagBtn}
              onClick={() => {
                triggerTapHaptic();
                onExpandArchitecture();
              }}
              aria-label="Expand Lanka MicroJob architecture diagram"
              title="Open full interactive architecture diagram"
            >
              Expand ⤢
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className={styles.terminalBody}>
        {activeTab === "topology" && (
          <div className={styles.archCanvas}>
            <div className={styles.archHintBar}>
              <span>Click any component below to inspect its role, data flow &amp; k3s configuration</span>
            </div>

            {/* Client -> Edge -> Gateway */}
            <div className={styles.archTierRow}>
              <button
                type="button"
                aria-pressed={selectedNode === "client"}
                onClick={() => handleNodeSelect("client")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${selectedNode === "client" ? styles.archNodeSelected : isConnected("client") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>Client</span>
                <strong className={styles.archNodeTitle}>React SPA</strong>
                <span className={styles.archNodeSub}>Vercel Edge</span>
              </button>
              <span className={styles.archArrow} aria-hidden="true">→</span>
              <button
                type="button"
                aria-pressed={selectedNode === "ingress"}
                onClick={() => handleNodeSelect("ingress")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${selectedNode === "ingress" ? styles.archNodeSelected : isConnected("ingress") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>Ingress</span>
                <strong className={styles.archNodeTitle}>AWS Elastic IP</strong>
                <span className={styles.archNodeSub}>EC2 Ubuntu Host</span>
              </button>
              <span className={styles.archArrow} aria-hidden="true">→</span>
              <button
                type="button"
                aria-pressed={selectedNode === "gateway"}
                onClick={() => handleNodeSelect("gateway")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${styles.archNodeAccent} ${selectedNode === "gateway" ? styles.archNodeSelected : isConnected("gateway") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>Gateway</span>
                <strong className={styles.archNodeTitle}>Spring Cloud GW</strong>
                <span className={styles.archNodeSub}>:9000 · CORS &amp; JWT</span>
              </button>
            </div>

            <div className={styles.archConnectorDown} aria-hidden="true">
              <span>ClusterIP Internal Routing</span>
            </div>

            {/* k3s Cluster Box */}
            <div className={styles.archClusterBox}>
              <div className={styles.archClusterHeader}>
                <span>k3s Kubernetes Cluster (AWS EC2)</span>
                <span className={styles.archClusterMeta}>5 Spring Boot Services</span>
              </div>
              <div className={styles.archSvcGrid}>
                {MICROSERVICE_NODES.map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    aria-pressed={selectedNode === svc.id}
                    onClick={() => handleNodeSelect(svc.id)}
                    className={`${styles.archSvcPill} ${styles.archNodeBtn} ${selectedNode === svc.id ? styles.archNodeSelected : isConnected(svc.id) ? styles.archNodeConnected : ""}`}
                  >
                    <div className={styles.archSvcTop}>
                      <span className={styles.archSvcName}>{svc.name}</span>
                      <span className={styles.archSvcPort}>{svc.port}</span>
                    </div>
                    <span className={styles.archSvcRoute}>{svc.route}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.archConnectorDown} aria-hidden="true">
              <span>Connection Pool · VPC Private Subnet</span>
            </div>

            {/* Data + CI/CD Split */}
            <div className={styles.archBottomSplit}>
              <button
                type="button"
                aria-pressed={selectedNode === "rds"}
                onClick={() => handleNodeSelect("rds")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${styles.archNodeData} ${selectedNode === "rds" ? styles.archNodeSelected : isConnected("rds") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>Database</span>
                <strong className={styles.archNodeTitle}>Amazon RDS PostgreSQL</strong>
                <span className={styles.archNodeSub}>Private Subnet · Relational Schemas</span>
              </button>
              <button
                type="button"
                aria-pressed={selectedNode === "cicd"}
                onClick={() => handleNodeSelect("cicd")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${selectedNode === "cicd" ? styles.archNodeSelected : isConnected("cicd") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>CI/CD Pipeline</span>
                <strong className={styles.archNodeTitle}>CodePipeline → CodeBuild → ECR</strong>
                <span className={styles.archNodeSub}>GitHub webhook → k3s rolling update</span>
              </button>
            </div>

            <ArchitectureInspector node={inspector} />
          </div>
        )}

        {activeTab === "pods" && (
          <div className={styles.terminalScreen}>
            <div className={styles.screenTopRow}>
              <div className={styles.cmdPromptRow}>
                <span className={styles.promptUser}>ec2@k3s</span>
                <span className={styles.promptSep}>:</span>
                <span className={styles.promptCmd}>
                  {k8sSubView === "pods" ? "kubectl get pods -n default" : "kubectl get svc -n default"}
                </span>
              </div>

              <div className={styles.k8sToggleGroup}>
                <button
                  type="button"
                  className={`${styles.subPill} ${k8sSubView === "pods" ? styles.subPillActive : ""}`}
                  onClick={() => {
                    triggerTapHaptic();
                    setK8sSubView("pods");
                  }}
                >
                  Pods (8/8)
                </button>
                <button
                  type="button"
                  className={`${styles.subPill} ${k8sSubView === "services" ? styles.subPillActive : ""}`}
                  onClick={() => {
                    triggerTapHaptic();
                    setK8sSubView("services");
                  }}
                >
                  Services
                </button>
              </div>
            </div>

            {k8sSubView === "pods" ? (
              <div className={styles.terminalTableWrap}>
                <table className={styles.terminalTable}>
                  <thead>
                    <tr>
                      <th>NAME</th>
                      <th>READY</th>
                      <th>STATUS</th>
                      <th>PORT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {REAL_PODS.map((pod) => (
                      <tr key={pod.name}>
                        <td className={styles.podName}>{pod.name}</td>
                        <td>{pod.ready}</td>
                        <td className={styles.statusRunning}>{pod.status}</td>
                        <td className={styles.portText}>{pod.port}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={styles.terminalTableWrap}>
                <table className={styles.terminalTable}>
                  <thead>
                    <tr>
                      <th>NAME</th>
                      <th>TYPE</th>
                      <th>CLUSTER-IP</th>
                      <th>PORT(S)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {REAL_SERVICES.map((svc) => (
                      <tr key={svc.name}>
                        <td className={styles.podName}>{svc.name}</td>
                        <td>
                          <span className={svc.type === "NodePort" ? styles.typeNodePort : styles.typeClusterIp}>
                            {svc.type}
                          </span>
                        </td>
                        <td className={styles.dimText}>{svc.clusterIp}</td>
                        <td className={styles.portText}>{svc.ports}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className={styles.terminalSubBar}>
              <span className={styles.subBarItem}>8/8 Pods Running</span>
              <span className={styles.subBarItem}>ClusterIP: 10.43.x.x</span>
              <span className={styles.subBarItem}>NodePorts: 30900, 30300</span>
            </div>
          </div>
        )}

        {activeTab === "cicd" && (
          <div className={styles.terminalScreen}>
            <div className={styles.awsPipelineHeader}>
              <div className={styles.awsPipelineTitleRow}>
                <span className={styles.awsPipelineName}>AWS CodePipeline · lanka-microjob</span>
                <span className={styles.awsStatusSuccessPill}>Succeeded</span>
              </div>
              <div className={styles.awsExecIdRow}>
                <span>Trigger: GitHub Webhook (main)</span>
                <span>Spec: buildspec.yml</span>
              </div>
            </div>

            <div className={styles.pipelineFlowGrid}>
              <div className={styles.pipelineStageCard}>
                <div className={styles.stageCardHeader}>
                  <span className={styles.stageCheckIcon}>✓</span>
                  <span className={styles.stageName}>Source</span>
                </div>
                <div className={styles.stageActionBox}>
                  <div className={styles.stageActionProvider}>GitHub App</div>
                  <div className={styles.stageActionCommit}>Push to main</div>
                </div>
              </div>

              <div className={styles.stageConnector} aria-hidden="true">→</div>
              <div className={styles.stageConnectorVertical} aria-hidden="true">↓</div>

              <div className={styles.pipelineStageCard}>
                <div className={styles.stageCardHeader}>
                  <span className={styles.stageCheckIcon}>✓</span>
                  <span className={styles.stageName}>Build &amp; Push</span>
                </div>
                <div className={styles.stageActionBox}>
                  <div className={styles.stageActionProvider}>AWS CodeBuild</div>
                  <div className={styles.stageActionCommit}>Maven + Docker → ECR</div>
                </div>
              </div>

              <div className={styles.stageConnector} aria-hidden="true">→</div>
              <div className={styles.stageConnectorVertical} aria-hidden="true">↓</div>

              <div className={styles.pipelineStageCard}>
                <div className={styles.stageCardHeader}>
                  <span className={styles.stageCheckIcon}>✓</span>
                  <span className={styles.stageName}>Deploy</span>
                </div>
                <div className={styles.stageActionBox}>
                  <div className={styles.stageActionProvider}>EC2 k3s</div>
                  <div className={styles.stageActionCommit}>kubectl rolling update</div>
                </div>
              </div>
            </div>

            <div className={styles.k6LogBox}>
              <div className={styles.k6AssertRow}>
                <span className={styles.k6CheckGreen}>✓</span>
                <span className={styles.k6CheckText}>k6 Mixed API Workload (100 VUs)</span>
                <span className={styles.k6CheckVal}>0.00% Failures · ~480ms p95</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Verified Telemetry */}
      <div className={styles.topologyFooter}>
        <div className={styles.statBox}>
          <span className={styles.statLabel}>Peak k6 Load</span>
          <span className={styles.statValue}>100 VUs</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statLabel}>HTTP Failures</span>
          <span className={styles.statValue} style={{ color: "#4ade80" }}>0.00%</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statLabel}>P95 Latency</span>
          <span className={styles.statValue} style={{ color: "#38bdf8" }}>~480 ms</span>
        </div>
      </div>
    </div>
  );
}
