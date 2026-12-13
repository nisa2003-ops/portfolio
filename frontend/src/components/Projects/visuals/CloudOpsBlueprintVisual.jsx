import { useState } from "react";
import { useHaptics } from "../../../hooks/useHaptics";
import { CLOUDOPS_NODES } from "./architectureSpecs";
import ArchitectureInspector from "./ArchitectureInspector";
import styles from "./visuals.module.css";

const TABS = [
  { id: "arch", label: "Architecture" },
  { id: "iac", label: "Terraform" },
  { id: "cicd", label: "OIDC CI/CD" },
  { id: "chaos", label: "Observability" },
];

export default function CloudOpsBlueprintVisual({ onExpandArchitecture }) {
  const [activeTab, setActiveTab] = useState("arch");
  const [selectedNode, setSelectedNode] = useState("oidc");
  const { triggerTapHaptic } = useHaptics();

  const inspector = CLOUDOPS_NODES[selectedNode] || CLOUDOPS_NODES.oidc;
  const isConnected = (id) => inspector.connected?.includes(id);

  const handleNodeSelect = (nodeId) => {
    triggerTapHaptic();
    setSelectedNode(nodeId);
  };

  return (
    <div className={styles.blueprintCard}>
      {/* Top Header */}
      <div className={styles.blueprintHeader}>
        <div className={styles.blueprintTitle}>
          <span>CloudOps · Interactive Architecture</span>
        </div>

        <div className={styles.headerActionsGroup}>
          <div className={styles.cloudopsTabs} role="tablist" aria-label="CloudOps architecture views">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`${styles.cloudopsTabBtn} ${activeTab === tab.id ? styles.cloudopsTabBtnActive : ""}`}
                onClick={() => {
                  triggerTapHaptic();
                  setActiveTab(tab.id);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {onExpandArchitecture && (
            <button
              type="button"
              className={styles.expandDiagBtn}
              onClick={() => {
                triggerTapHaptic();
                onExpandArchitecture();
              }}
              aria-label="Expand CloudOps architecture diagram"
              title="Open full CloudOps architecture diagram"
            >
              Expand ⤢
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: INTERACTIVE SYSTEM ARCHITECTURE TOPOLOGY */}
      {activeTab === "arch" && (
        <div className={styles.cloudopsPanel}>
          <div className={styles.archCanvas}>
            <div className={styles.archHintBar}>
              <span>Click any infrastructure or pipeline node to inspect IAM, VPC &amp; SRE details</span>
            </div>

            {/* Delivery Plane */}
            <div className={styles.archTierRow}>
              <button
                type="button"
                aria-pressed={selectedNode === "github"}
                onClick={() => handleNodeSelect("github")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${selectedNode === "github" ? styles.archNodeSelected : isConnected("github") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>CI Pipeline</span>
                <strong className={styles.archNodeTitle}>GitHub Actions</strong>
                <span className={styles.archNodeSub}>Flake8 · Pytest · Trivy</span>
              </button>
              <span className={styles.archArrow} aria-hidden="true">→</span>
              <button
                type="button"
                aria-pressed={selectedNode === "oidc"}
                onClick={() => handleNodeSelect("oidc")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${styles.archNodeAccent} ${selectedNode === "oidc" ? styles.archNodeSelected : isConnected("oidc") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>Federation</span>
                <strong className={styles.archNodeTitle}>AWS IAM OIDC</strong>
                <span className={styles.archNodeSub}>Zero static secrets</span>
              </button>
              <span className={styles.archArrow} aria-hidden="true">→</span>
              <button
                type="button"
                aria-pressed={selectedNode === "ecr"}
                onClick={() => handleNodeSelect("ecr")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${selectedNode === "ecr" ? styles.archNodeSelected : isConnected("ecr") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>Registry</span>
                <strong className={styles.archNodeTitle}>Amazon ECR</strong>
                <span className={styles.archNodeSub}>:sha &amp; :previous</span>
              </button>
            </div>

            <div className={styles.archConnectorDown} aria-hidden="true">
              <span>AWS SSM Run Command (Port 22 Closed)</span>
            </div>

            {/* AWS VPC & Compute */}
            <div className={styles.archClusterBox}>
              <div className={styles.archClusterHeader}>
                <span>AWS VPC (Zero-NAT Dev Layout) · Terraform IaC</span>
                <span className={styles.archClusterMeta}>Security Groups + SSM</span>
              </div>
              <div className={styles.archBottomSplit}>
                <button
                  type="button"
                  aria-pressed={selectedNode === "fastapi"}
                  onClick={() => handleNodeSelect("fastapi")}
                  className={`${styles.archNode} ${styles.archNodeBtn} ${selectedNode === "fastapi" ? styles.archNodeSelected : isConnected("fastapi") ? styles.archNodeConnected : ""}`}
                >
                  <span className={styles.archNodeTag}>Runtime (EC2)</span>
                  <strong className={styles.archNodeTitle}>FastAPI Container</strong>
                  <span className={styles.archNodeSub}>Non-root UID 10001 · /health /ready</span>
                </button>
                <button
                  type="button"
                  aria-pressed={selectedNode === "observability"}
                  onClick={() => handleNodeSelect("observability")}
                  className={`${styles.archNode} ${styles.archNodeBtn} ${styles.archNodeData} ${selectedNode === "observability" ? styles.archNodeSelected : isConnected("observability") ? styles.archNodeConnected : ""}`}
                >
                  <span className={styles.archNodeTag}>Telemetry</span>
                  <strong className={styles.archNodeTitle}>Prometheus &amp; Grafana</strong>
                  <span className={styles.archNodeSub}>RED /metrics · Alert Rules</span>
                </button>
              </div>
            </div>

            <ArchitectureInspector node={inspector} />
          </div>

          <div className={styles.cloudopsMetricsRow}>
            <div className={styles.cloudopsMiniTile}>
              <span className={styles.miniMetricLabel}>Container User</span>
              <span className={styles.miniMetricVal} style={{ color: "#38bdf8" }}>UID 10001</span>
            </div>
            <div className={styles.cloudopsMiniTile}>
              <span className={styles.miniMetricLabel}>SSH Port 22</span>
              <span className={styles.miniMetricVal} style={{ color: "#4ade80" }}>Closed (SSM)</span>
            </div>
            <div className={styles.cloudopsMiniTile}>
              <span className={styles.miniMetricLabel}>Dev VPC Savings</span>
              <span className={styles.miniMetricVal} style={{ color: "#a78bfa" }}>~$32/mo</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MODULAR TERRAFORM & COST/SECURITY HARDENING */}
      {activeTab === "iac" && (
        <div className={styles.cloudopsPanel}>
          <div className={styles.treeContainer}>
            <div className={styles.treeItem}>
              <span className={styles.treeIcon}>├──</span>
              <span className={styles.treeResource}>module.vpc</span>
              <span className={styles.treeComment}># Zero-NAT dev VPC (~$32/mo saved)</span>
            </div>
            <div className={styles.treeItem}>
              <span className={styles.treeIcon}>├──</span>
              <span className={styles.treeResource}>module.security_groups</span>
              <span className={styles.treeComment}># Port 22 closed · SSM-only access</span>
            </div>
            <div className={styles.treeItem}>
              <span className={styles.treeIcon}>├──</span>
              <span className={styles.treeResource}>module.iam</span>
              <span className={styles.treeComment}># OIDC + SSMCore + ECRReadOnly</span>
            </div>
            <div className={styles.treeItem}>
              <span className={styles.treeIcon}>├──</span>
              <span className={styles.treeResource}>module.ecr &amp; ec2</span>
              <span className={styles.treeComment}># Two-stage slim · UID 10001 non-root</span>
            </div>
            <div className={styles.treeItem}>
              <span className={styles.treeIcon}>└──</span>
              <span className={styles.treeResource}>bootstrap/state</span>
              <span className={styles.treeComment}># Optional S3 + DynamoDB state lock</span>
            </div>
          </div>

          <div className={styles.cloudopsNoteBox}>
            <span className={`${styles.phaseTag} ${styles.phaseDone}`}>IaC Modules</span>
            <span className={styles.milestoneDesc}>
              Reproducible AWS networking, IAM roles, ECR registry, and EC2 compute managed via modular Terraform.
            </span>
          </div>
        </div>
      )}

      {/* TAB 3: ZERO-SECRET OIDC CI/CD & AUTO ROLLBACK */}
      {activeTab === "cicd" && (
        <div className={styles.cloudopsPanel}>
          <div className={styles.cloudopsFlowGroup}>
            <div className={styles.cloudopsFlowBlock}>
              <span className={styles.cloudopsFlowLabel}>CI · Push &amp; PR Gate</span>
              <div className={styles.cloudopsSteps}>
                <span className={styles.cloudopsStep}>Flake8 Lint</span>
                <span className={styles.cloudopsArrow}>→</span>
                <span className={styles.cloudopsStep}>Pytest Suite</span>
                <span className={styles.cloudopsArrow}>→</span>
                <span className={styles.cloudopsStep}>2-Stage Build</span>
                <span className={styles.cloudopsArrow}>→</span>
                <span className={styles.cloudopsStepWarn}>Trivy Scan</span>
              </div>
            </div>

            <div className={styles.cloudopsFlowBlock}>
              <span className={styles.cloudopsFlowLabel}>CD · Zero-Secret OIDC Deploy</span>
              <div className={styles.cloudopsSteps}>
                <span className={styles.cloudopsStep}>AWS OIDC STS</span>
                <span className={styles.cloudopsArrow}>→</span>
                <span className={styles.cloudopsStep}>ECR :sha</span>
                <span className={styles.cloudopsArrow}>→</span>
                <span className={styles.cloudopsStep}>SSM RunCmd</span>
                <span className={styles.cloudopsArrow}>→</span>
                <span className={styles.cloudopsStepOk}>/health Check</span>
              </div>
            </div>
          </div>

          <div className={styles.cloudopsNoteBox}>
            <span className={`${styles.phaseTag} ${styles.phaseDone}`}>Auto-Rollback</span>
            <span className={styles.milestoneDesc}>
              Reverts EC2 container to <code>:previous</code> if <code>/health</code> fails; <code>/ready</code> returns <code>503</code> when unready.
            </span>
          </div>
        </div>
      )}

      {/* TAB 4: PROMETHEUS RED TELEMETRY & CHAOS DRILLS */}
      {activeTab === "chaos" && (
        <div className={styles.cloudopsPanel}>
          <div className={styles.cloudopsAlertsGrid}>
            <div className={styles.cloudopsAlertRow}>
              <span className={styles.alertRuleName}>ServiceDown</span>
              <code className={styles.alertEndpoint}>/chaos/toggle-readiness</code>
              <span className={`${styles.phaseTag} ${styles.phaseDone}`}>503 Probe</span>
            </div>
            <div className={styles.cloudopsAlertRow}>
              <span className={styles.alertRuleName}>HighHttpErrorRate</span>
              <code className={styles.alertEndpoint}>/chaos/error</code>
              <span className={`${styles.phaseTag} ${styles.phaseActive}`}>&gt;5% 5xx</span>
            </div>
            <div className={styles.cloudopsAlertRow}>
              <span className={styles.alertRuleName}>HighRequestLatencyP95</span>
              <code className={styles.alertEndpoint}>/chaos/inject-latency</code>
              <span className={`${styles.phaseTag} ${styles.phaseActive}`}>P95 &gt;500ms</span>
            </div>
          </div>

          <div className={styles.cloudopsNoteBox}>
            <span className={`${styles.phaseTag} ${styles.phaseDone}`}>RED Telemetry</span>
            <span className={styles.milestoneDesc}>
              <code>compose.yaml</code>, <code>simulate_traffic.py</code>, and <code>health_check.py</code> validate Prometheus alerts &amp; Grafana dashboards.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
