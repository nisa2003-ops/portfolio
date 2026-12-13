import { useState } from "react";
import { useHaptics } from "../../../hooks/useHaptics";
import { DENGUE_VIEWS, DENGUE_DETAIL_NODES } from "./dengueSpecs";
import styles from "./DengueInteractiveArchitecture.module.css";

const DEFAULT_NODE_BY_VIEW = {
  data: "chrono-split",
  training: "model-benchmark",
  inference: "test-eval",
};

export default function DengueInteractiveArchitecture({ onExpandArchitecture }) {
  const [activeView, setActiveView] = useState("data");
  const [selectedId, setSelectedId] = useState("chrono-split");
  const { triggerTapHaptic } = useHaptics();

  const selectedNode =
    DENGUE_DETAIL_NODES[selectedId] || DENGUE_DETAIL_NODES[DEFAULT_NODE_BY_VIEW[activeView]];

  const handleViewChange = (viewId) => {
    triggerTapHaptic();
    setActiveView(viewId);
    setSelectedId(DEFAULT_NODE_BY_VIEW[viewId]);
  };

  const handleSelectNode = (nodeId) => {
    const target = DENGUE_DETAIL_NODES[nodeId];
    if (!target) return;
    triggerTapHaptic();
    if (target.view !== activeView) {
      setActiveView(target.view);
    }
    setSelectedId(nodeId);
  };

  const handleReset = () => {
    triggerTapHaptic();
    setActiveView("data");
    setSelectedId("chrono-split");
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
        <div className={styles.viewTabs} role="tablist" aria-label="Dengue MLOps architecture views">
          {DENGUE_VIEWS.map((v) => (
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
        <span className={styles.legendHint}>
          Click any stage to inspect schema contracts, leakage guards, dependencies &amp; repository state
        </span>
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
          {activeView === "data" && (
            <div className={styles.viewStack}>
              <div className={styles.boundaryBox}>
                <div className={styles.boundaryHeader}>
                  <span>Immutable Inputs &amp; Reporting-Interval Alignment (configs/data.yaml)</span>
                  <span className={styles.boundaryNote}>Zero Forward/Backward Weather Fill</span>
                </div>
                <div className={styles.row2}>
                  <button
                    type="button"
                    aria-pressed={selectedId === "raw-csv"}
                    onClick={() => handleSelectNode("raw-csv")}
                    className={`${styles.nodeCard} ${getNodeStateClass("raw-csv")}`}
                  >
                    <span className={styles.nodeTag}>Immutable Inputs</span>
                    <strong className={styles.nodeTitle}>Raw Dengue &amp; Weather CSVs</strong>
                    <span className={styles.nodeSub}>25,766 dengue · 142,371 weather · 27 locs</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={selectedId === "interval-merge"}
                    onClick={() => handleSelectNode("interval-merge")}
                    className={`${styles.nodeCard} ${getNodeStateClass("interval-merge")}`}
                  >
                    <span className={styles.nodeTag}>merge_asof Alignment</span>
                    <strong className={styles.nodeTitle}>Interval Merge &amp; Quality Gate</strong>
                    <span className={styles.nodeSub}>73.26% matched · 18,825 7-day weeks</span>
                  </button>
                </div>
              </div>

              <div className={styles.flowArrow}>↓ Historical lags built before weather exclusion</div>

              <div className={styles.boundaryBoxAccent}>
                <div className={styles.boundaryHeader}>
                  <span>Temporal Integrity &amp; Leakage Barrier</span>
                  <span className={styles.boundaryNote}>All Districts Kept Together per Week</span>
                </div>
                <div className={styles.row2}>
                  <button
                    type="button"
                    aria-pressed={selectedId === "feature-eng"}
                    onClick={() => handleSelectNode("feature-eng")}
                    className={`${styles.nodeCard} ${getNodeStateClass("feature-eng")}`}
                  >
                    <span className={styles.nodeTag}>Week t → t+1 Contract</span>
                    <strong className={styles.nodeTitle}>Gap-Aware Lags &amp; Target</strong>
                    <span className={styles.nodeSub}>cases_lag_1..4 · 4/8w means · 23 cols</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={selectedId === "chrono-split"}
                    onClick={() => handleSelectNode("chrono-split")}
                    className={`${styles.nodeCard} ${getNodeStateClass("chrono-split")}`}
                  >
                    <span className={styles.nodeTag}>Leakage Guard</span>
                    <strong className={styles.nodeTitle}>Chronological Split &amp; Purge</strong>
                    <span className={styles.nodeSub}>70 / 15 / 15 · Purges crossing labels</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeView === "training" && (
            <div className={styles.viewStack}>
              <div className={styles.boundaryBoxAccent}>
                <div className={styles.boundaryHeader}>
                  <span>Training-Period-Only Fitting Scope</span>
                  <span className={styles.boundaryNote}>Validation/Test Unseen During Fit</span>
                </div>
                <div className={styles.row2}>
                  <button
                    type="button"
                    aria-pressed={selectedId === "quantile-thresholds"}
                    onClick={() => handleSelectNode("quantile-thresholds")}
                    className={`${styles.nodeCard} ${getNodeStateClass("quantile-thresholds")}`}
                  >
                    <span className={styles.nodeTag}>Label Discretization</span>
                    <strong className={styles.nodeTitle}>Training-Only Frozen Quantiles</strong>
                    <span className={styles.nodeSub}>50th / 80th pct → LOW · MEDIUM · HIGH</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={selectedId === "sklearn-pipeline"}
                    onClick={() => handleSelectNode("sklearn-pipeline")}
                    className={`${styles.nodeCard} ${getNodeStateClass("sklearn-pipeline")}`}
                  >
                    <span className={styles.nodeTag}>sklearn ColumnTransformer</span>
                    <strong className={styles.nodeTitle}>Encapsulated Preprocessing</strong>
                    <span className={styles.nodeSub}>Median imputer · OHE · LogReg scaler</span>
                  </button>
                </div>
              </div>

              <div className={styles.flowArrow}>↓ Validation f1_macro Selection (Balanced Weights)</div>

              <div className={styles.row2}>
                <button
                  type="button"
                  aria-pressed={selectedId === "model-benchmark"}
                  onClick={() => handleSelectNode("model-benchmark")}
                  className={`${styles.nodeCard} ${getNodeStateClass("model-benchmark")}`}
                >
                  <span className={styles.nodeTag}>Estimator Comparison</span>
                  <strong className={styles.nodeTitle}>3-Model Benchmark &amp; CV Tuning</strong>
                  <span className={styles.nodeSub}>LogReg · RF · XGBoost (0.7612 val F1)</span>
                </button>
                <button
                  type="button"
                  aria-pressed={selectedId === "mlflow-bundle"}
                  onClick={() => handleSelectNode("mlflow-bundle")}
                  className={`${styles.nodeCard} ${getNodeStateClass("mlflow-bundle")}`}
                >
                  <span className={styles.nodeTag}>Provenance &amp; Archive</span>
                  <strong className={styles.nodeTitle}>MLflow Archive &amp; Joblib Bundle</strong>
                  <span className={styles.nodeSub}>best_model.joblib + SHA-256 · Zero server</span>
                </button>
              </div>
            </div>
          )}

          {activeView === "inference" && (
            <div className={styles.viewStack}>
              <div className={styles.boundaryBoxGreen}>
                <div className={styles.boundaryHeader}>
                  <span>Held-Out Audit &amp; Local Contract Inference</span>
                  <span className={styles.boundaryNote}>No External HTTP Service Required</span>
                </div>
                <div className={styles.row2}>
                  <button
                    type="button"
                    aria-pressed={selectedId === "test-eval"}
                    onClick={() => handleSelectNode("test-eval")}
                    className={`${styles.nodeCard} ${getNodeStateClass("test-eval")}`}
                  >
                    <span className={styles.nodeTag}>Single-Pass Held-Out Eval</span>
                    <strong className={styles.nodeTitle}>Test Evaluation &amp; Reports</strong>
                    <span className={styles.nodeSub}>Test F1: 0.7888 · HIGH Recall: 84.37%</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={selectedId === "risk-predictor"}
                    onClick={() => handleSelectNode("risk-predictor")}
                    className={`${styles.nodeCard} ${getNodeStateClass("risk-predictor")}`}
                  >
                    <span className={styles.nodeTag}>Input Validation</span>
                    <strong className={styles.nodeTitle}>RiskPredictor Schema Guard</strong>
                    <span className={styles.nodeSub}>23 exact features · Complete-weather gate</span>
                  </button>
                </div>
              </div>

              <div className={styles.flowArrow}>↓ Validated local bundle prediction</div>

              <div className={styles.row1}>
                <button
                  type="button"
                  aria-pressed={selectedId === "local-output"}
                  onClick={() => handleSelectNode("local-output")}
                  className={`${styles.nodeCard} ${getNodeStateClass("local-output")}`}
                >
                  <span className={styles.nodeTag}>Prediction Contract</span>
                  <strong className={styles.nodeTitle}>CLI / Python Risk Output</strong>
                  <span className={styles.nodeSub}>Returns risk_class (LOW/MEDIUM/HIGH), class probabilities &amp; persisted model_version</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Rich Component Inspector */}
        <aside className={styles.inspector} aria-live="polite">
          <div className={styles.inspectorTop}>
            <span className={styles.inspectorLayer}>{selectedNode.layer}</span>
            <span className={styles.inspectorStatus}>{selectedNode.status}</span>
          </div>

          <h3 className={styles.inspectorTitle}>{selectedNode.title}</h3>
          <p className={styles.inspectorSubtitle}>{selectedNode.subtitle}</p>
          <p className={styles.inspectorSummary}>{selectedNode.summary}</p>

          <div className={styles.inspectorSection}>
            <span className={styles.inspectorLabel}>Technologies &amp; Artifacts</span>
            <div className={styles.techRow}>
              {selectedNode.tech.map((t) => (
                <span key={t} className={styles.techPill}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className={styles.inspectorSection}>
            <span className={styles.inspectorLabel}>Verified Implementation Details</span>
            <ul className={styles.detailList}>
              {selectedNode.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <div className={styles.depGrid}>
            <div>
              <span className={styles.inspectorLabel}>Upstream</span>
              <div className={styles.depList}>
                {selectedNode.upstream.length > 0 ? (
                  selectedNode.upstream.map((upId) => (
                    <button
                      key={upId}
                      type="button"
                      className={styles.depChipUp}
                      onClick={() => handleSelectNode(upId)}
                    >
                      ↑ {DENGUE_DETAIL_NODES[upId]?.title || upId}
                    </button>
                  ))
                ) : (
                  <span className={styles.depNone}>Pipeline Origin</span>
                )}
              </div>
            </div>
            <div>
              <span className={styles.inspectorLabel}>Downstream</span>
              <div className={styles.depList}>
                {selectedNode.downstream.length > 0 ? (
                  selectedNode.downstream.map((downId) => (
                    <button
                      key={downId}
                      type="button"
                      className={styles.depChipDown}
                      onClick={() => handleSelectNode(downId)}
                    >
                      ↓ {DENGUE_DETAIL_NODES[downId]?.title || downId}
                    </button>
                  ))
                ) : (
                  <span className={styles.depNone}>Terminal Output</span>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
