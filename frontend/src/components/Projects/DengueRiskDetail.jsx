import { useState, useEffect } from "react";
import { PROJECTS } from "../../constants/data";
import { useHaptics } from "../../hooks/useHaptics";
import DengueInteractiveArchitecture from "./visuals/DengueInteractiveArchitecture";
import { DENGUE_PIPELINE_STAGES } from "./visuals/dengueSpecs";
import styles from "./DengueRiskDetail.module.css";

const TOC_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture" },
  { id: "pipeline", label: "Pipeline" },
  { id: "testing", label: "Testing" },
  { id: "decisions", label: "Decisions" },
  { id: "learnings", label: "Learnings" },
];

const HERO_STACK = [
  "Python 3.11",
  "Pandas",
  "Scikit-learn",
  "XGBoost",
  "MLflow",
  "Joblib",
  "PyYAML",
  "Pytest",
];

const SNAPSHOT_GROUPS = [
  {
    group: "DATA & CALENDAR",
    items: [
      { label: "Dengue Dataset", value: "25,766 rows · 26 areas (2006–2025)" },
      { label: "Weather Records", value: "142,371 obs · 27 locs (2010–2024)" },
      { label: "Complete Weeks", value: "73.26% matched · 18,825 (7/7 days)" },
      { label: "Split Rule", value: "70 / 15 / 15 Weeks + Boundary Purge" },
    ],
  },
  {
    group: "MODELING & PROVENANCE",
    items: [
      { label: "Candidate Models", value: "LogReg · Random Forest · XGBoost" },
      { label: "Champion Bundle", value: "XGBoost (20260926T042125Z-8605deab)" },
      { label: "Target Quantiles", value: "50th & 80th pct (Train-Only Fit)" },
      { label: "Saved Artifacts", value: "best_model.joblib + JSON Contracts" },
    ],
  },
  {
    group: "EVALUATION & QA",
    items: [
      { label: "Validation F1", value: "0.7612 (Selection Metric)" },
      { label: "Test Macro F1", value: "0.7888 (best_model_test.json)" },
      { label: "HIGH-Risk Recall", value: "84.37% Sensitivity" },
      { label: "Local QA Suites", value: "5 Pytest Modules + Ruff Lint" },
    ],
  },
];

const HIGHLIGHT_CARDS = [
  {
    title: "1. Interval-Aligned Weather Merge",
    summary: "Assigns daily weather to Saturday–Friday dengue intervals via backward pd.merge_asof.",
    note: "Requires 7/7 weather days (min_days_per_week: 7); leaves partial weeks NaN rather than distorting rainfall sums.",
  },
  {
    title: "2. Gap-Aware Lag Engineering",
    summary: "Builds 23 week-t features (cases_lag_1..4, 4/8w means, climate lags) across contiguous segments.",
    note: "Calendar breaks invalidate affected lags instead of shifting across missing historical weeks.",
  },
  {
    title: "3. Chronological Split & Purge",
    summary: "Splits distinct forecast weeks in time order (70/15/15) while keeping all 25 districts together.",
    note: "Purges training rows crossing validation_start and validation rows reaching test_start.",
  },
  {
    title: "4. Frozen Training Quantiles",
    summary: "Fits 50th/80th percentile cutoffs and ColumnTransformer imputers on training counts only.",
    note: "Locks LOW, MEDIUM, and HIGH thresholds identically for validation, test, and local inference.",
  },
  {
    title: "5. Multi-Model & Historical MLflow",
    summary: "Compares Logistic Regression, Random Forest, and XGBoost using balanced weights.",
    note: "Validation f1_macro picks winner once; historical mlflow/ & mlruns/ records preserved alongside local bundle.",
  },
  {
    title: "6. Contract-Validated Inference",
    summary: "RiskPredictor validates 23 exact columns, finite bounds, whole counts, and weather completeness.",
    note: "Runs deterministically from best_model.joblib with zero HTTP server or tracking daemon dependencies.",
  },
];

const LEAKAGE_CONTROLS = [
  {
    id: "temporal",
    code: "A",
    title: "Temporal & Target Leakage Purging",
    summary: "Time-ordered week splits paired with strict target_date boundary purging and CV fold isolation.",
    risk: "Random k-fold splitting or unpurged boundary rows leak future outbreak trends into past folds.",
    control: "chronological_split() enforces train.target_date < validation_start and validation.target_date < test_start, dropping boundary-crossing rows cleanly.",
    details: [
      "All districts sharing a reporting week remain in the exact same split period.",
      "Optional RandomizedSearchCV wraps quantile fitting inside QuantileClassifier per expanding fold.",
    ],
  },
  {
    id: "calendar",
    code: "B",
    title: "Reporting Calendar vs. ISO Week Alignment",
    summary: "Backward merge_asof assigns daily weather strictly inside observed reporting windows.",
    risk: "Joining daily weather by ISO calendar week numbers misaligns Saturday–Friday epidemiological intervals.",
    control: "aggregate_weather() maps weather dates within [start_date, end_date] per district while preserving source year/week audit keys.",
    details: [
      "Two 2009 calendar transitions containing 6/8-day start gaps invalidate adjacent targets/lags automatically.",
    ],
  },
  {
    id: "weather",
    code: "C",
    title: "Incomplete Weather & Station Coverage Hygiene",
    summary: "Zero backward/forward filling of missing climate rows; transparent exclusion of unmapped areas.",
    risk: "Filling missing weather stations or reporting 3-day rainfall sums as full weeks introduces synthetic climate bias.",
    control: "Enforces min_match_fraction: 0.65 (73.26% matched), retains Kalmunai honestly outside complete-weather evaluation (25 districts), and omits unmeasured humidity.",
    details: [
      "Complete-weather filtering occurs AFTER historical lag construction so timeline context stays intact.",
    ],
  },
  {
    id: "quantiles",
    code: "D",
    title: "Training-Only Thresholds & Class Balance",
    summary: "Relative outbreak cutoffs and preprocessing statistics remain frozen out of validation/test splits.",
    risk: "Global quantile computation or post-hoc test threshold tuning invalidates fair model selection.",
    control: "fit_thresholds() freezes 50th and 80th percentiles on training targets only; Logistic Regression uses StandardScaler while tree ensembles consume raw median-imputed features with balanced weights.",
    details: [
      "Raises DataValidationError immediately if training lacks all 3 risk classes or quantiles collapse.",
    ],
  },
  {
    id: "schema",
    code: "E",
    title: "Inference Schema & Bounds Enforcement",
    summary: "RiskPredictor rejects malformed inputs, raw daily weather, and district mismatches before prediction.",
    risk: "Silent NaN coercions or mismatched feature columns degrade local inference reliability.",
    control: "validate_features() enforces exact 23-column conformance, integer case counts, valid month/quarter bounds, canonical district aliases, and observed weather checks.",
    details: [
      "Returns structured risk_class, normalized class probabilities summing to 1.0, and persisted model_version.",
    ],
  },
];

const TESTING_CATEGORIES = [
  {
    code: "A",
    title: "Data Cleaning & Merging Contracts",
    status: "Verified in Repo Suite",
    statusTone: "passed",
    summary: "tests/test_data.py & tests/test_validation.py verify schema normalization, invalid count rejection, and location joins.",
    details: [
      "Rejects non-numeric, infinite, negative, or fractional case counts via DataValidationError.",
      "Verifies location_id mapping (NuwaraEliya -> Nuwara Eliya) and rejects overlapping reporting windows.",
      "Honest execution note: live pytest was not invoked inside this portfolio frontend workspace; status reflects verified test source.",
    ],
  },
  {
    code: "B",
    title: "Gap-Aware Features & Quantile Splits",
    status: "Verified in Repo Suite",
    statusTone: "passed",
    summary: "tests/test_features.py & tests/test_model.py assert 7-day lag adjacency, gap invalidation, and frozen quantile thresholds.",
    details: [
      "Confirms missing calendar weeks NaN-out affected cases_lag_* and rolling windows rather than lagging over gaps.",
      "Tests boundary row purging across train/validation/test cuts and exact LOW/MEDIUM/HIGH threshold classification.",
    ],
  },
  {
    code: "C",
    title: "End-to-End Local Training & Tuning Pipeline",
    status: "Verified in Repo Suite",
    statusTone: "passed",
    summary: "tests/test_training.py runs full training & prediction (with and without tuning) while disabling external services.",
    details: [
      "Explicitly monkeypatches mlflow, dotenv, fastapi, evidently, and dvc to None in sys.modules to prove standalone local execution.",
      "Asserts validation_comparison.json, best_model_test.json, best_model.joblib, and RiskPredictor consistency.",
    ],
  },
  {
    code: "D",
    title: "Recorded Champion Evaluation",
    status: "Recorded Result",
    statusTone: "passed",
    summary: "reports/model_report.md records selected XGBoost model 20260926T042125Z-8605deab evaluated once on held-out test labels.",
    details: [
      "Validation Selection Metric (f1_macro): 0.7612 | Test Macro F1: 0.7888 | HIGH-Risk Recall: 0.8437 (84.37%).",
      "Calculated over complete-weather overlap (25 districts, 2010–June 2024); requires updated weather data for newer forecasts.",
    ],
  },
  {
    code: "E",
    title: "Static Code Quality (Ruff)",
    status: "Configured in Repo",
    statusTone: "neutral",
    summary: "ruff==0.16.8 configured in requirements.txt and pyproject.toml (`ruff check .`).",
    details: [
      "Documented verification gate in README.md alongside `pytest`; not executed inside this frontend workspace.",
    ],
  },
  {
    code: "F",
    title: "FastAPI Serving & Live Inference API",
    status: "Not Implemented",
    statusTone: "unimplemented",
    summary: "Active main branch executes purely as a local Python package and CLI pipeline without a Docker or FastAPI web server.",
    details: [
      "README.md confirms: 'Load the saved model for local predictions without running a service'.",
      "Operational serving would first require provider license provenance, ingestion automation, and probability calibration.",
    ],
  },
];

const CHALLENGES = [
  {
    title: "1. Aligning Irregular Dengue Calendars With Daily Weather",
    challenge:
      "Weekly dengue datasets use Saturday–Friday intervals with occasional 6/8-day year transitions, causing ISO week joins to misalign weather windows and exaggerate partial rainfall totals.",
    solution:
      "Replaced calendar-week matching with backward pd.merge_asof constrained by date <= end_date and enforced min_days_per_week: 7 before numeric aggregation.",
    details: [
      "Evidence: src/data/merge_data.py reports 73.26% match across 25,766 raw rows and 18,825 complete 7-day weeks in README.md.",
      "Takeaway: Preserving missingness (Kalmunai exclusion, NaN partial weeks) maintains domain truthfulness far better than synthetic backfilling.",
    ],
  },
  {
    title: "2. Preventing Temporal Target Leakage Across Panel Splits",
    challenge:
      "Shuffled cross-validation or global dataset scaling leaks future epidemic surges and target distributions backward into training estimators.",
    solution:
      "Implemented chronological_split() keeping all districts per week together, purged target_date >= boundary rows, and scoped quantiles/imputers inside training and CV folds.",
    details: [
      "Evidence: src/data/split_data.py boundary masks, src/features/build_features.py 7-day segment checks, and QuantileClassifier in src/models/tune.py.",
      "Takeaway: Panel time-series MLOps requires purging boundary-crossing labels alongside encapsulating every stateful transform.",
    ],
  },
  {
    title: "3. Global Quantile Scope, Provenance & Zero-Server Trade-offs",
    challenge:
      "External tracking servers can break offline academic reproduction, while raw district case quantiles have population-scale and weather-window trade-offs.",
    solution:
      "Preserved historical mlflow/mlruns records for reference while bundling pipeline, frozen thresholds, feature schema, and processed CSV SHA-256 into atomic best_model.joblib.",
    details: [
      "Methodological Limits: 50th/80th percentiles are global (not population-adjusted per capita), weather overlap spans Jan 2010–Jun 2024 (vs dengue to Dec 2025), humidity is absent, and upstream CSV licenses remain unverified.",
      "Infrastructure Trade-off: Local CPU joblib execution removes REST serving complexity in favor of zero-dependency auditability verified by tests/test_training.py.",
    ],
  },
];

const COMPACT_STACK = [
  { category: "Core & Data", items: ["Python 3.11", "Pandas", "NumPy", "SciPy"] },
  { category: "Estimators", items: ["Scikit-learn", "XGBoost (hist)", "Balanced Weights"] },
  { category: "MLOps & Bundle", items: ["Joblib", "MLflow (Historical)", "SHA-256 Digest"] },
  { category: "Contracts & Conf", items: ["PyYAML", "JSON Schema", "Matplotlib"] },
  { category: "QA & Runtime", items: ["Pytest", "pytest-cov", "Ruff", "Local CPU API"] },
];

const KEY_LEARNINGS = [
  {
    topic: "Interval Joins Beat ISO Week Matching",
    detail: "Using backward pd.merge_asof bounded by reporting start/end dates avoided off-by-one week distortions on non-ISO year boundaries.",
  },
  {
    topic: "Boundary Target Purging Stops Leakage",
    detail: "Dropping training rows whose next-week target reaches validation_start is essential for genuine causal out-of-sample forecasting.",
  },
  {
    topic: "Never Extrapolate Partial Rainfall Sums",
    detail: "Enforcing 7/7 observed days before numeric aggregation avoids artificial drought signals during incomplete weather weeks.",
  },
  {
    topic: "Freeze Quantiles Inside Training Scope",
    detail: "Keeping 50th/80th percentile outbreak thresholds locked from training prevents evaluation drift across validation and test sets.",
  },
  {
    topic: "Track HIGH-Risk Recall Alongside Macro F1",
    detail: "Pairing Macro F1 (0.7888) with HIGH-risk sensitivity (84.37%) evaluates rare outbreak surge detection honestly.",
  },
  {
    topic: "Bundle Contracts for Reproducibility",
    detail: "Packaging sklearn preprocessing, schema validation, thresholds, and dataset SHA-256 hashes inside best_model.joblib eliminates external service fragility.",
  },
];

export default function DengueRiskDetail({
  onBackToProjects,
  onNavigateCaseStudy,
  onOpenArchitecture,
}) {
  const { triggerTapHaptic } = useHaptics();
  const [activeToc, setActiveToc] = useState("overview");
  const [activeStageIdx, setActiveStageIdx] = useState(3);
  const [expandedControls, setExpandedControls] = useState({ temporal: true });
  const [expandedTestCat, setExpandedTestCat] = useState("D");
  const [expandedChallenges, setExpandedChallenges] = useState({});

  const project = PROJECTS.find((p) => p.slug === "dengue-risk-mlops");
  const prevProject = PROJECTS.find((p) => p.slug === "cloudops-platform");
  const activeStage = DENGUE_PIPELINE_STAGES[activeStageIdx] || DENGUE_PIPELINE_STAGES[0];

  useEffect(() => {
    const sections = TOC_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (sections.length === 0) return undefined;

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target?.id) {
          setActiveToc(visible.target.id);
        }
      },
      { rootMargin: "-25% 0px -65% 0px" }
    );

    sections.forEach((sec) => obs.observe(sec));
    return () => obs.disconnect();
  }, []);

  if (!project) return null;

  const jumpTo = (id) => {
    triggerTapHaptic();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleMap = (setter, key) => {
    triggerTapHaptic();
    setter((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRouteClick = (e, route) => {
    triggerTapHaptic();
    if (
      onNavigateCaseStudy &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      e.button === 0
    ) {
      e.preventDefault();
      onNavigateCaseStudy(route);
    }
  };

  return (
    <section className={styles.page} aria-labelledby="dengue-hero-title">
      <div className="section-inner">
        {/* Top Bar */}
        <div className={styles.topBar}>
          <a
            href="/#projects"
            className={styles.backBtn}
            onClick={(e) => {
              triggerTapHaptic();
              if (onBackToProjects) {
                e.preventDefault();
                onBackToProjects();
              }
            }}
          >
            ← Back to Portfolio
          </a>

          <span className={styles.breadcrumbText}>
            Projects / 03 · Dengue Risk MLOps
          </span>
        </div>

        {/* SECTION 1: COMPACT PROJECT HERO */}
        <header className={styles.heroCard}>
          <div className={styles.heroBadges}>
            <span className={styles.badgeNum}>Project 03</span>
            <span className={styles.badgeCat}>Machine Learning &amp; MLOps</span>
            <span className={styles.badgeType}>Applied ML Pipeline · Undergraduate CS</span>
            <span className={styles.badgeRole}>Role: ML &amp; Data Pipeline Engineer</span>
          </div>

          <h1 id="dengue-hero-title" className={styles.heroTitle}>
            Dengue Risk MLOps
          </h1>
          <p className={styles.heroDesc}>
            A leakage-free epidemiological ML pipeline classifying next-week (t+1) dengue outbreak risk (LOW, MEDIUM, HIGH) across 25 Sri Lankan reporting districts using interval-aligned weather records, purged chronological validation splits, multi-model comparison, and contract-validated local inference.
          </p>

          <div className={styles.disclaimerNote}>
            <strong>Academic System Scope:</strong> Risk classes represent relative training-period case quantiles (50th/80th percentiles), not clinical outbreak definitions or medically calibrated probabilities.
          </div>

          <div className={styles.heroStack}>
            {HERO_STACK.map((t) => (
              <span key={t} className={styles.stackPill}>
                {t}
              </span>
            ))}
          </div>

          <div className={styles.heroActions}>
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.actionPrimary}
                onClick={triggerTapHaptic}
              >
                GitHub Repository ↗
              </a>
            )}
            <button
              type="button"
              className={styles.actionSecondary}
              onClick={() => {
                triggerTapHaptic();
                onOpenArchitecture?.("dengue-risk-mlops");
              }}
            >
              Architecture Explorer ⤢
            </button>
          </div>
        </header>

        {/* COMPACT SECTION NAVIGATOR */}
        <nav className={styles.tocBar} aria-label="Dengue MLOps page sections">
          {TOC_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(item.id)}
              className={`${styles.tocLink} ${activeToc === item.id ? styles.tocLinkActive : ""}`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* SECTION 2: OVERVIEW & ENGINEERING HIGHLIGHTS */}
        <section id="overview" className={styles.sectionBlock}>
          <h2 className={styles.sectionTitle}>Overview &amp; Engineering Highlights</h2>

          <div className={styles.summaryTrioGrid}>
            <article className={styles.overviewItem}>
              <h3>Problem</h3>
              <p>
                Time-series outbreak forecasting easily leaks future targets under random splits, while joining daily weather on ISO weeks distorts Saturday–Friday reporting intervals and unmapped areas like Kalmunai.
              </p>
            </article>

            <article className={styles.overviewItem}>
              <h3>Objectives</h3>
              <ul>
                <li>Keep raw dengue (25,766 rows) &amp; weather (142,371 obs) CSVs immutable</li>
                <li>Align weather intervals strictly without synthetic missing-day imputation</li>
                <li>Compare LogReg, Random Forest &amp; XGBoost via Validation Macro F1</li>
                <li>Persist reproducible contracts for server-free local inference</li>
              </ul>
            </article>

            <article className={styles.overviewItem}>
              <h3>Engineering Ownership</h3>
              <p>
                Built YAML-configured <code>data_pipeline.py</code> (`merge_asof` + gap invalidation) and <code>training_pipeline.py</code> (purged chronological splits, train-only quantiles, SHA-256 metadata, and `RiskPredictor` schema verification).
              </p>
            </article>
          </div>

          <div className={styles.featuresGrid}>
            {HIGHLIGHT_CARDS.map((card) => (
              <article key={card.title} className={styles.featureCard}>
                <h3 className={styles.featureTitle}>{card.title}</h3>
                <p className={styles.featureSummary}>{card.summary}</p>
                <p className={styles.featureNote}>{card.note}</p>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 3: INTERACTIVE ARCHITECTURE */}
        <section id="architecture" className={styles.sectionBlock}>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Interactive Architecture</h2>
            <p className={styles.sectionLead}>
              Switch across Data &amp; Leakage Control, Training &amp; MLflow Provenance, and Held-Out Evaluation &amp; Inference - click any stage to trace contracts and dependencies.
            </p>
          </div>

          <div className={styles.snapshotGroupsGrid}>
            {SNAPSHOT_GROUPS.map((grp) => (
              <div key={grp.group} className={styles.snapshotGroup}>
                <h3 className={styles.snapshotGroupTitle}>{grp.group}</h3>
                <div className={styles.snapshotRows}>
                  {grp.items.map((item) => (
                    <div key={item.label} className={styles.snapshotRow}>
                      <span className={styles.snapshotLabel}>{item.label}</span>
                      <span className={styles.snapshotValue}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <DengueInteractiveArchitecture
            onExpandArchitecture={() => onOpenArchitecture?.("dengue-risk-mlops")}
          />
        </section>

        {/* SECTION 4: PIPELINE & LEAKAGE CONTROL */}
        <section id="pipeline" className={styles.sectionBlock}>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Pipeline &amp; Leakage Control</h2>
            <p className={styles.sectionLead}>
              Interactive 8-stage modeling workflow (`run_pipeline.py` → `RiskPredictor`) paired with expandable temporal leakage and contract guards.
            </p>
          </div>

          <div className={styles.pipelineStrip} role="tablist" aria-label="Dengue MLOps pipeline stages">
            {DENGUE_PIPELINE_STAGES.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                role="tab"
                aria-selected={activeStageIdx === idx}
                onClick={() => {
                  triggerTapHaptic();
                  setActiveStageIdx(idx);
                }}
                className={`${styles.stageBtn} ${activeStageIdx === idx ? styles.stageBtnActive : ""}`}
              >
                <span className={styles.stageStep}>{st.step}</span>
                <span className={styles.stageName}>{st.name}</span>
              </button>
            ))}
          </div>

          <article className={styles.stageDetailCard} aria-live="polite">
            <div className={styles.stageDetailTop}>
              <div>
                <span className={styles.stageDetailEyebrow}>Stage {activeStage.step} of 08</span>
                <h3 className={styles.stageDetailTitle}>{activeStage.name}</h3>
              </div>
              <span className={styles.stageDetailStatus}>{activeStage.status}</span>
            </div>

            <p className={styles.stageDetailDesc}>{activeStage.description}</p>

            <div className={styles.stageMetaGrid}>
              <div className={styles.stageMetaBox}>
                <span className={styles.metaLabel}>Input</span>
                <p>{activeStage.input}</p>
              </div>
              <div className={styles.stageMetaBox}>
                <span className={styles.metaLabel}>Output</span>
                <p>{activeStage.output}</p>
              </div>
              <div className={styles.stageMetaBox}>
                <span className={styles.metaLabel}>Implementation</span>
                <div className={styles.metaPills}>
                  {activeStage.technologies.map((tech) => (
                    <span key={tech} className={styles.metaPill}>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </article>

          {/* Expandable Leakage Guards */}
          <div className={styles.accordionStack}>
            {LEAKAGE_CONTROLS.map((item) => {
              const isOpen = !!expandedControls[item.id];
              return (
                <article key={item.id} className={styles.accordionCard}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    className={styles.accordionTrigger}
                    onClick={() => toggleMap(setExpandedControls, item.id)}
                  >
                    <div className={styles.accordionLeft}>
                      <span className={styles.securityCode}>{item.code}</span>
                      <div>
                        <h3 className={styles.accordionTitle}>{item.title}</h3>
                        <p className={styles.accordionSummary}>{item.summary}</p>
                      </div>
                    </div>
                    <span className={styles.expandAction}>{isOpen ? "Hide −" : "Inspect Guard +"}</span>
                  </button>

                  {isOpen && (
                    <div className={styles.accordionBody}>
                      <p className={styles.secRow}>
                        <span className={styles.secLabelRisk}>Risk:</span> {item.risk}
                      </p>
                      <p className={styles.secRow}>
                        <span className={styles.secLabelControl}>Implemented Control:</span> {item.control}
                      </p>
                      <ul className={styles.accordionList}>
                        {item.details.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION 5: TESTING & EVALUATION RESULTS */}
        <section id="testing" className={styles.sectionBlock}>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Testing &amp; Evaluation Results</h2>
            <p className={styles.sectionLead}>
              Recorded benchmark metrics from <code>reports/model_report.md</code> paired with repository test suite status - fastAPI web serving is intentionally unimplemented.
            </p>
          </div>

          <div className={styles.benchmarkBanner}>
            <div className={styles.benchStat}>
              <span className={styles.benchLabel}>Validation f1_macro</span>
              <strong className={styles.benchVal}>0.7612</strong>
            </div>
            <div className={styles.benchStat}>
              <span className={styles.benchLabel}>Held-Out Test Macro F1</span>
              <strong className={styles.benchValCyan}>0.7888</strong>
            </div>
            <div className={styles.benchStat}>
              <span className={styles.benchLabel}>HIGH-Risk Outbreak Recall</span>
              <strong className={styles.benchValGreen}>84.37%</strong>
            </div>
            <div className={styles.benchStat}>
              <span className={styles.benchLabel}>Selected Champion</span>
              <strong className={styles.benchValMono}>XGBoost · 8605deab</strong>
            </div>
          </div>

          <div className={styles.testingList}>
            {TESTING_CATEGORIES.map((cat) => {
              const isOpen = expandedTestCat === cat.code;
              return (
                <div key={cat.code} className={styles.testCard}>
                  <button
                    type="button"
                    className={styles.testHeader}
                    aria-expanded={isOpen}
                    onClick={() => {
                      triggerTapHaptic();
                      setExpandedTestCat(isOpen ? "" : cat.code);
                    }}
                  >
                    <div className={styles.testHeaderLeft}>
                      <span
                        className={`${styles.testBadge} ${
                          cat.statusTone === "passed"
                            ? styles.badgePassed
                            : cat.statusTone === "unimplemented"
                            ? styles.badgeUnimpl
                            : styles.badgeNeutral
                        }`}
                      >
                        {cat.status}
                      </span>
                      <span className={styles.testCategory}>
                        {cat.code}. {cat.title}
                      </span>
                    </div>
                    <span className={styles.testToggle}>{isOpen ? "Hide −" : "Expand +"}</span>
                  </button>
                  <p className={styles.testSummary}>{cat.summary}</p>
                  {isOpen && (
                    <ul className={styles.testDetails}>
                      {cat.details.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 6: CHALLENGES & METHODOLOGICAL DECISIONS */}
        <section id="decisions" className={styles.sectionBlock}>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Challenges &amp; Methodological Decisions</h2>
          </div>

          <div className={styles.costFigures}>
            <div className={styles.costMetric}>
              <span>Evaluated Weather Overlap</span>
              <strong>25 Districts (Kalmunai Excluded)</strong>
            </div>
            <div className={styles.costMetric}>
              <span>Complete 7-Day Intervals</span>
              <strong>18,825 Rows (73.26% Match)</strong>
            </div>
            <div className={styles.costMetric}>
              <span>Observed Weather Window</span>
              <strong>Jan 2010 – Jun 2024</strong>
            </div>
          </div>

          <div className={styles.challengesList}>
            {CHALLENGES.map((item) => {
              const isOpen = !!expandedChallenges[item.title];
              return (
                <article key={item.title} className={styles.challengeCard}>
                  <div className={styles.challengeHeadRow}>
                    <h3 className={styles.challengeTitle}>{item.title}</h3>
                    <button
                      type="button"
                      className={styles.expandAction}
                      aria-expanded={isOpen}
                      onClick={() => toggleMap(setExpandedChallenges, item.title)}
                    >
                      {isOpen ? "Hide Context −" : "Scope, Limits & Evidence +"}
                    </button>
                  </div>
                  <p className={styles.secRow}>
                    <span className={styles.secLabelRisk}>Challenge:</span> {item.challenge}
                  </p>
                  <p className={styles.secRow}>
                    <span className={styles.secLabelControl}>Solution:</span> {item.solution}
                  </p>

                  {isOpen && (
                    <ul className={styles.accordionList}>
                      {item.details.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION 7: TECHNOLOGY STACK & KEY LEARNINGS */}
        <section id="learnings" className={styles.sectionBlock}>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Technology Stack &amp; Key Learnings</h2>
          </div>

          <div className={styles.techCompactGrid}>
            {COMPACT_STACK.map((cat) => (
              <div key={cat.category} className={styles.techCatCard}>
                <h3 className={styles.techCatTitle}>{cat.category}</h3>
                <div className={styles.techCatPills}>
                  {cat.items.map((item) => (
                    <span key={item} className={styles.techCatPill}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.learningsGrid}>
            {KEY_LEARNINGS.map((l) => (
              <article key={l.topic} className={styles.learningCard}>
                <h4>{l.topic}</h4>
                <p>{l.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* BOTTOM NAVIGATION */}
        <footer className={styles.bottomNav}>
          {prevProject ? (
            <a
              href={prevProject.route}
              className={styles.bottomCard}
              onClick={(e) => handleRouteClick(e, prevProject.route)}
            >
              <span className={styles.bottomDir}>← Previous Project · 02</span>
              <strong className={styles.bottomTitle}>{prevProject.title}</strong>
            </a>
          ) : (
            <div />
          )}

          <a
            href="/#projects"
            className={`${styles.bottomCard} ${styles.bottomCardRight}`}
            onClick={(e) => {
              triggerTapHaptic();
              if (onBackToProjects) {
                e.preventDefault();
                onBackToProjects();
              }
            }}
          >
            <span className={styles.bottomDir}>Portfolio Index →</span>
            <strong className={styles.bottomTitle}>Explore All Projects</strong>
          </a>
        </footer>
      </div>
    </section>
  );
}
