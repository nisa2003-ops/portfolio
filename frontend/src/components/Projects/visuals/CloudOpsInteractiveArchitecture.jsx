import { useState } from "react";
import { useHaptics } from "../../../hooks/useHaptics";
import { CLOUDOPS_VIEWS, CLOUDOPS_DETAIL_NODES } from "./cloudopsSpecs";
import styles from "./CloudOpsInteractiveArchitecture.module.css";

const DEFAULT_NODE_BY_VIEW = {
  infra: "ec2",
  cicd: "oidc",
  obs: "fastapi",
};

export default function CloudOpsInteractiveArchitecture({ onExpandArchitecture }) {
  const [activeView, setActiveView] = useState("infra");
  const [selectedId, setSelectedId] = useState("ec2");
  const { triggerTapHaptic } = useHaptics();

  const selectedNode = CLOUDOPS_DETAIL_NODES[selectedId] || CLOUDOPS_DETAIL_NODES[DEFAULT_NODE_BY_VIEW[activeView]];

  const handleViewChange = (viewId) => {
    triggerTapHaptic();
    setActiveView(viewId);
    setSelectedId(DEFAULT_NODE_BY_VIEW[viewId]);
  };

  const handleSelectNode = (nodeId) => {
    const target = CLOUDOPS_DETAIL_NODES[nodeId];
    if (!target) return;
    triggerTapHaptic();
    if (target.view !== activeView) {
      setActiveView(target.view);
    }
    setSelectedId(nodeId);
  };

  const handleReset = () => {
    triggerTapHaptic();
    setActiveView("infra");
    setSelectedId("ec2");
  };

  const getNodeStateClass = (id) => {
    if (selectedId === id) return styles.nodeSelected;
    if (selectedNode.upstream?.includes(id)) return styles.nodeUpstream;
    if (selectedNode.downstream?.includes(id)) return styles.nodeDownstream;
    return styles.nodeDimmed;
  };

  return (
    <div className={styles.wrapper}>
      {/* View Switcher & Actions */}
      <div className={styles.topToolbar}>
        <div className={styles.viewTabs} role="tablist" aria-label="CloudOps architecture views">
          {CLOUDOPS_VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={activeView === v.id}
              className={`${styles.viewTab} ${activeView === v.id ? styles.viewTabActive : ""}`}
              onClick={() => handleViewChange(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className={styles.toolbarRight}>
          <button type="button" className={styles.resetBtn} onClick={handleReset}>
            Reset View
          </button>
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
      </div>

      {/* Legend */}
      <div className={styles.legendBar}>
        <span className={styles.legendHint}>Click any node to trace flow, dependencies, security role &amp; implementation status</span>
        <div className={styles.legendItems}>
          <span className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotSelected}`} /> Selected
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotUpstream}`} /> Upstream
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotDownstream}`} /> Downstream
          </span>
        </div>
      </div>

      <div className={styles.splitGrid}>
        {/* Interactive Canvas */}
        <div className={styles.canvas}>
          {activeView === "infra" && (
            <div className={styles.viewStack}>
              {/* External Control & Registry Row */}
              <div className={styles.row2}>
                <button
                  type="button"
                  aria-pressed={selectedId === "ssm"}
                  onClick={() => handleSelectNode("ssm")}
                  className={`${styles.nodeCard} ${getNodeStateClass("ssm")}`}
                >
                  <span className={styles.nodeTag}>Remote Control Plane</span>
                  <strong className={styles.nodeTitle}>AWS Systems Manager (SSM)</strong>
                  <span className={styles.nodeSub}>Session Manager &amp; Run Command · No SSH</span>
                </button>
                <button
                  type="button"
                  aria-pressed={selectedId === "ecr-infra"}
                  onClick={() => handleSelectNode("ecr-infra")}
                  className={`${styles.nodeCard} ${getNodeStateClass("ecr-infra")}`}
                >
                  <span className={styles.nodeTag}>Container Registry</span>
                  <strong className={styles.nodeTitle}>Amazon ECR (cloudops-dev-app)</strong>
                  <span className={styles.nodeSub}>Stores :$GITHUB_SHA &amp; :latest tags</span>
                </button>
              </div>

              {/* VPC Container */}
              <div className={styles.vpcBoundary}>
                <div className={styles.boundaryHeader}>
                  <button
                    type="button"
                    aria-pressed={selectedId === "vpc"}
                    onClick={() => handleSelectNode("vpc")}
                    className={`${styles.boundaryTitleBtn} ${selectedId === "vpc" ? styles.boundaryBtnActive : ""}`}
                  >
                    AWS VPC (10.0.0.0/16 · Zero-NAT Dev Design)
                  </button>
                  <span className={styles.boundaryTag}>us-east-1 · IGW Routing</span>
                </div>

                <div className={styles.subnetBoundary}>
                  <div className={styles.boundaryHeader}>
                    <button
                      type="button"
                      aria-pressed={selectedId === "subnet"}
                      onClick={() => handleSelectNode("subnet")}
                      className={`${styles.boundaryTitleBtn} ${selectedId === "subnet" ? styles.boundaryBtnActive : ""}`}
                    >
                      Public Subnet (10.0.1.0/24 · us-east-1a) + Internet Gateway
                    </button>
                  </div>

                  <div className={styles.row3}>
                    <button
                      type="button"
                      aria-pressed={selectedId === "sg"}
                      onClick={() => handleSelectNode("sg")}
                      className={`${styles.nodeCard} ${getNodeStateClass("sg")}`}
                    >
                      <span className={styles.nodeTag}>Firewall</span>
                      <strong className={styles.nodeTitle}>Security Group</strong>
                      <span className={styles.nodeSub}>TCP 8000 Ingress · Port 22 Closed</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={selectedId === "ec2"}
                      onClick={() => handleSelectNode("ec2")}
                      className={`${styles.nodeCard} ${getNodeStateClass("ec2")}`}
                    >
                      <span className={styles.nodeTag}>Compute Host</span>
                      <strong className={styles.nodeTitle}>EC2 (t3.micro · AL2023)</strong>
                      <span className={styles.nodeSub}>Docker + SSM Agent · IAM Profile</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={selectedId === "container"}
                      onClick={() => handleSelectNode("container")}
                      className={`${styles.nodeCard} ${getNodeStateClass("container")}`}
                    >
                      <span className={styles.nodeTag}>Runtime (:8000)</span>
                      <strong className={styles.nodeTitle}>FastAPI Container</strong>
                      <span className={styles.nodeSub}>Non-root UID 10001 · /health</span>
                    </button>
                  </div>
                </div>

                <p className={styles.accuracyNote}>
                  Repo Note: Networking &amp; compute wiring is declared in <code>terraform/environments/dev/main.tf</code>; individual <code>terraform/modules/*/main.tf</code> files currently mirror bootstrap state code on <code>main</code>.
                </p>
              </div>
            </div>
          )}

          {activeView === "cicd" && (
            <div className={styles.viewStack}>
              <div className={styles.cicdGrid}>
                <button
                  type="button"
                  aria-pressed={selectedId === "repo"}
                  onClick={() => handleSelectNode("repo")}
                  className={`${styles.nodeCard} ${getNodeStateClass("repo")}`}
                >
                  <span className={styles.nodeTag}>01 · Source</span>
                  <strong className={styles.nodeTitle}>GitHub Repository</strong>
                  <span className={styles.nodeSub}>main &amp; feature/* branches</span>
                </button>

                <button
                  type="button"
                  aria-pressed={selectedId === "ci-quality"}
                  onClick={() => handleSelectNode("ci-quality")}
                  className={`${styles.nodeCard} ${getNodeStateClass("ci-quality")}`}
                >
                  <span className={styles.nodeTag}>02 · CI Gate</span>
                  <strong className={styles.nodeTitle}>Flake8 + Pytest (7 Tests)</strong>
                  <span className={styles.nodeSub}>ci.yml test-and-lint job</span>
                </button>

                <button
                  type="button"
                  aria-pressed={selectedId === "trivy"}
                  onClick={() => handleSelectNode("trivy")}
                  className={`${styles.nodeCard} ${getNodeStateClass("trivy")}`}
                >
                  <span className={styles.nodeTag}>03 · Security Scan</span>
                  <strong className={styles.nodeTitle}>Docker Build + Trivy</strong>
                  <span className={styles.nodeSub}>CRITICAL/HIGH (exit-code: 0)</span>
                </button>

                <button
                  type="button"
                  aria-pressed={selectedId === "oidc"}
                  onClick={() => handleSelectNode("oidc")}
                  className={`${styles.nodeCard} ${getNodeStateClass("oidc")}`}
                >
                  <span className={styles.nodeTag}>04 · Zero-Secret Auth</span>
                  <strong className={styles.nodeTitle}>GitHub OIDC → AWS IAM</strong>
                  <span className={styles.nodeSub}>AssumeRoleWithWebIdentity</span>
                </button>

                <button
                  type="button"
                  aria-pressed={selectedId === "ecr-cd"}
                  onClick={() => handleSelectNode("ecr-cd")}
                  className={`${styles.nodeCard} ${getNodeStateClass("ecr-cd")}`}
                >
                  <span className={styles.nodeTag}>05 · Registry</span>
                  <strong className={styles.nodeTitle}>Push to Amazon ECR</strong>
                  <span className={styles.nodeSub}>:$GITHUB_SHA &amp; :latest</span>
                </button>

                <button
                  type="button"
                  aria-pressed={selectedId === "ssm-deploy"}
                  onClick={() => handleSelectNode("ssm-deploy")}
                  className={`${styles.nodeCard} ${getNodeStateClass("ssm-deploy")}`}
                >
                  <span className={styles.nodeTag}>06 · Deploy &amp; Verify</span>
                  <strong className={styles.nodeTitle}>SSM Run + /health Rollback</strong>
                  <span className={styles.nodeSub}>Checks :8000/health → :previous</span>
                </button>
              </div>
            </div>
          )}

          {activeView === "obs" && (
            <div className={styles.viewStack}>
              <div className={styles.obsGrid}>
                <button
                  type="button"
                  aria-pressed={selectedId === "fastapi"}
                  onClick={() => handleSelectNode("fastapi")}
                  className={`${styles.nodeCard} ${getNodeStateClass("fastapi")}`}
                >
                  <span className={styles.nodeTag}>Instrumented App (:8000)</span>
                  <strong className={styles.nodeTitle}>FastAPI + RED Middleware</strong>
                  <span className={styles.nodeSub}>/health · /ready · /metrics · /chaos/*</span>
                </button>

                <button
                  type="button"
                  aria-pressed={selectedId === "prometheus"}
                  onClick={() => handleSelectNode("prometheus")}
                  className={`${styles.nodeCard} ${getNodeStateClass("prometheus")}`}
                >
                  <span className={styles.nodeTag}>Metrics Scraper (:9090)</span>
                  <strong className={styles.nodeTitle}>Prometheus (v2.54.1)</strong>
                  <span className={styles.nodeSub}>5s scrape · Excludes /metrics hits</span>
                </button>

                <button
                  type="button"
                  aria-pressed={selectedId === "alerts"}
                  onClick={() => handleSelectNode("alerts")}
                  className={`${styles.nodeCard} ${getNodeStateClass("alerts")}`}
                >
                  <span className={styles.nodeTag}>Alerting Rules (30s for)</span>
                  <strong className={styles.nodeTitle}>alert_rules.yml</strong>
                  <span className={styles.nodeSub}>ServiceDown · ErrorRate · LatencyP95</span>
                </button>

                <button
                  type="button"
                  aria-pressed={selectedId === "grafana"}
                  onClick={() => handleSelectNode("grafana")}
                  className={`${styles.nodeCard} ${getNodeStateClass("grafana")}`}
                >
                  <span className={styles.nodeTag}>Visualization (:3000)</span>
                  <strong className={styles.nodeTitle}>Grafana (v11.2.0)</strong>
                  <span className={styles.nodeSub}>Provisioned 5-panel SRE dashboard</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Component Specification Inspector */}
        <aside className={styles.inspectorPanel} aria-label="Selected component technical specification">
          <div className={styles.inspectorTop}>
            <span className={styles.inspectorEyebrow}>Component Specification</span>
            <span className={styles.inspectorStatus}>{selectedNode.status}</span>
          </div>

          <h3 className={styles.inspectorTitle}>{selectedNode.title}</h3>

          <div className={styles.inspectorBlock}>
            <span className={styles.inspectorLabel}>Description</span>
            <p className={styles.inspectorText}>{selectedNode.description}</p>
          </div>

          <div className={styles.inspectorBlock}>
            <span className={styles.inspectorLabel}>Technologies</span>
            <p className={styles.inspectorMono}>{selectedNode.technology}</p>
          </div>

          <div className={styles.inspectorBlock}>
            <span className={styles.inspectorLabel}>Security Responsibility</span>
            <p className={styles.inspectorText}>{selectedNode.security}</p>
          </div>

          <div className={styles.inspectorBlock}>
            <span className={styles.inspectorLabel}>Request / Deployment Flow</span>
            <div className={styles.flowBox}>
              <div><strong>In:</strong> {selectedNode.flowIn}</div>
              <div><strong>Out:</strong> {selectedNode.flowOut}</div>
            </div>
          </div>

          <div className={styles.inspectorBlock}>
            <span className={styles.inspectorLabel}>Dependencies (Click to Trace)</span>
            <div className={styles.depGroup}>
              {selectedNode.upstream?.length > 0 && (
                <div className={styles.depRow}>
                  <span className={styles.depUpLabel}>Upstream:</span>
                  {selectedNode.upstream.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={styles.depChipUp}
                      onClick={() => handleSelectNode(id)}
                    >
                      {CLOUDOPS_DETAIL_NODES[id]?.title || id}
                    </button>
                  ))}
                </div>
              )}
              {selectedNode.downstream?.length > 0 && (
                <div className={styles.depRow}>
                  <span className={styles.depDownLabel}>Downstream:</span>
                  {selectedNode.downstream.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={styles.depChipDown}
                      onClick={() => handleSelectNode(id)}
                    >
                      {CLOUDOPS_DETAIL_NODES[id]?.title || id}
                    </button>
                  ))}
                </div>
              )}
              {(!selectedNode.upstream?.length && !selectedNode.downstream?.length) && (
                <span className={styles.noDeps}>Terminal component in this view</span>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
