import { useState } from "react";
import { useHaptics } from "../../../hooks/useHaptics";
import { DENGUE_NODES } from "./architectureSpecs";
import ArchitectureInspector from "./ArchitectureInspector";
import styles from "./visuals.module.css";

const TABS = [
  { id: "pipeline", label: "MLOps Pipeline" },
  { id: "metrics", label: "Evaluation" },
];

export default function DengueMlopsVisual({ onExpandArchitecture }) {
  const [activeTab, setActiveTab] = useState("pipeline");
  const [selectedNode, setSelectedNode] = useState("split");
  const { triggerTapHaptic } = useHaptics();

  const inspector = DENGUE_NODES[selectedNode] || DENGUE_NODES.split;
  const isConnected = (id) => inspector.connected?.includes(id);

  const handleNodeSelect = (nodeId) => {
    triggerTapHaptic();
    setSelectedNode(nodeId);
  };

  return (
    <div className={styles.mlopsCard}>
      {/* Header */}
      <div className={styles.mlopsHeader}>
        <div className={styles.mlopsTitle}>
          <span>Dengue Risk · Interactive MLOps</span>
        </div>

        <div className={styles.headerActionsGroup}>
          <div className={styles.cloudopsTabs} role="tablist" aria-label="Dengue MLOps views">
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
              aria-label="Expand Dengue MLOps architecture diagram"
              title="Open full MLOps pipeline diagram"
            >
              Expand ⤢
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: INTERACTIVE MLOPS PIPELINE ARCHITECTURE */}
      {activeTab === "pipeline" && (
        <div className={styles.cloudopsPanel}>
          <div className={styles.archCanvas}>
            <div className={styles.archHintBar}>
              <span>Click any pipeline stage to inspect data splitting, features &amp; MLflow provenance</span>
            </div>

            <div className={styles.archTierRow}>
              <button
                type="button"
                aria-pressed={selectedNode === "ingestion"}
                onClick={() => handleNodeSelect("ingestion")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${selectedNode === "ingestion" ? styles.archNodeSelected : isConnected("ingestion") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>Ingestion</span>
                <strong className={styles.archNodeTitle}>Case &amp; Weather Data</strong>
                <span className={styles.archNodeSub}>Pandas · Complete-weather filter</span>
              </button>
              <span className={styles.archArrow} aria-hidden="true">→</span>
              <button
                type="button"
                aria-pressed={selectedNode === "split"}
                onClick={() => handleNodeSelect("split")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${styles.archNodeAccent} ${selectedNode === "split" ? styles.archNodeSelected : isConnected("split") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>Validation</span>
                <strong className={styles.archNodeTitle}>Chronological Split</strong>
                <span className={styles.archNodeSub}>No leakage · Lag features</span>
              </button>
            </div>

            <div className={styles.archConnectorDown} aria-hidden="true">
              <span>Training &amp; Experiment Tracking</span>
            </div>

            <div className={styles.archTierRow}>
              <button
                type="button"
                aria-pressed={selectedNode === "modeling"}
                onClick={() => handleNodeSelect("modeling")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${selectedNode === "modeling" ? styles.archNodeSelected : isConnected("modeling") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>Modeling</span>
                <strong className={styles.archNodeTitle}>Scikit-learn &amp; XGBoost</strong>
                <span className={styles.archNodeSub}>LogReg · RF · XGBoost</span>
              </button>
              <span className={styles.archArrow} aria-hidden="true">→</span>
              <button
                type="button"
                aria-pressed={selectedNode === "mlflow"}
                onClick={() => handleNodeSelect("mlflow")}
                className={`${styles.archNode} ${styles.archNodeBtn} ${styles.archNodeData} ${selectedNode === "mlflow" ? styles.archNodeSelected : isConnected("mlflow") ? styles.archNodeConnected : ""}`}
              >
                <span className={styles.archNodeTag}>Tracking &amp; Provenance</span>
                <strong className={styles.archNodeTitle}>MLflow Registry</strong>
                <span className={styles.archNodeSub}>Frozen thresholds · JSON audit</span>
              </button>
            </div>

            <ArchitectureInspector node={inspector} />
          </div>

          <div className={styles.mlopsMethodologyNote}>
            <strong>Methodology:</strong> Fitted on training period only · Chronological validation · Frozen decision thresholds
          </div>
        </div>
      )}

      {/* TAB 2: EVALUATION BENCHMARKS */}
      {activeTab === "metrics" && (
        <div className={styles.cloudopsPanel}>
          <div className={styles.mlopsModelRow}>
            <span className={styles.mlopsModelName}>Champion: XGBoost</span>
            <span className={styles.registryBadge}>v20260926T-8605deab</span>
          </div>

          <div className={styles.mlopsBody}>
            <div className={styles.rocChartBox}>
              <span className={styles.chartLabel}>Model Evaluation Benchmark</span>

              <div className={styles.benchmarkBarGroup}>
                <div className={styles.benchmarkItem}>
                  <div className={styles.benchmarkHeader}>
                    <span className={styles.benchmarkName}>HIGH-Risk Recall</span>
                    <span className={styles.benchmarkValHighlight}>84.37%</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div className={styles.barFillGreen} style={{ width: "84.37%" }} />
                  </div>
                </div>

                <div className={styles.benchmarkItem}>
                  <div className={styles.benchmarkHeader}>
                    <span className={styles.benchmarkName}>Test Macro F1</span>
                    <span className={styles.benchmarkVal}>0.7888</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div className={styles.barFillCyan} style={{ width: "78.88%" }} />
                  </div>
                </div>

                <div className={styles.benchmarkItem}>
                  <div className={styles.benchmarkHeader}>
                    <span className={styles.benchmarkName}>Validation Macro F1</span>
                    <span className={styles.benchmarkVal}>0.7612</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div className={styles.barFillPurple} style={{ width: "76.12%" }} />
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.mlopsMetricsGrid}>
              <div className={styles.metricTile}>
                <span className={styles.metricTileLabel}>High-Risk Sensitivity</span>
                <span className={styles.metricTileVal} style={{ color: "#34d399" }}>0.8437</span>
              </div>
              <div className={styles.metricTile}>
                <span className={styles.metricTileLabel}>Final Test Macro F1</span>
                <span className={styles.metricTileVal} style={{ color: "#38bdf8" }}>0.7888</span>
              </div>
              <div className={styles.metricTile}>
                <span className={styles.metricTileLabel}>Provenance File</span>
                <span className={styles.metricTileVal} style={{ color: "#a78bfa", fontSize: "0.72rem", wordBreak: "break-all" }}>
                  best_model_test.json
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
