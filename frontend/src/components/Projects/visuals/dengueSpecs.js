export const DENGUE_VIEWS = [
  { id: "data", label: "Data & Leakage Control" },
  { id: "training", label: "Training & MLflow" },
  { id: "inference", label: "Evaluation & Inference" },
];

export const DENGUE_DETAIL_NODES = {
  "raw-csv": {
    id: "raw-csv",
    view: "data",
    layer: "Data Ingestion",
    title: "Raw Dengue & Weather CSVs",
    subtitle: "25,766 dengue rows · 142,371 weather obs · 27 locations",
    status: "Implemented (Immutable inputs in data/raw/)",
    tech: ["CSV Datasets", "PyYAML", "configs/data.yaml"],
    summary:
      "Read-only ingestion of sri_lanka_dengue_weekly.csv (2006-12-23 to 2025-12-13 across 26 reporting areas including Kalmunai), weatherData.csv (2010-01-01 to 2024-06-08), and 27-row locationData.csv lookup.",
    details: [
      "Header punctuation/dots are normalized against configs/data.yaml aliases",
      "Weather measurements include mean/min/max temperature, rainfall sum, and daily max wind",
      "Humidity is absent in raw data so no humidity values are fabricated",
    ],
    upstream: [],
    downstream: ["interval-merge"],
  },
  "interval-merge": {
    id: "interval-merge",
    view: "data",
    layer: "Alignment & Validation",
    title: "Interval Merge & Quality Gate",
    subtitle: "pd.merge_asof · 73.26% matched · 18,825 complete weeks",
    status: "Implemented (src/data/merge_data.py)",
    tech: ["Pandas merge_asof", "min_days_per_week: 7", "min_match_fraction: 0.65"],
    summary:
      "Assigns daily weather to each district's actual Saturday-Friday start_date/end_date interval using backward merge_asof instead of ISO weeks that misalign year boundaries.",
    details: [
      "Partial weeks keep numeric aggregates as NaN rather than partial rainfall sums",
      "Kalmunai has no matching weather location and is reported transparently",
      "Persists clean tables and reports/metrics/data_quality.json via --data-only",
    ],
    upstream: ["raw-csv"],
    downstream: ["feature-eng"],
  },
  "feature-eng": {
    id: "feature-eng",
    view: "data",
    layer: "Feature Engineering",
    title: "Gap-Aware Lags & Next-Week Target",
    subtitle: "cases_lag_1..4 · 4/8w rolling means · t+1 adjacency check",
    status: "Implemented (src/features/build_features.py & create_target.py)",
    tech: ["Pandas GroupBy", "7-Day Segment Check", "Calendar Features"],
    summary:
      "Constructs 23 allowlisted features available after week t ends (cases lags 1-4, rolling 4/8-week means, rainfall/temp lags, growth rate, calendar metadata) inside contiguous 7-day segments.",
    details: [
      "Calendar gaps invalidate affected lags and windows instead of silently shifting across missing weeks",
      "Target next_week_cases requires exact 7-day adjacency to target_date",
      "Excludes incomplete-weather rows after building historical lags so 25 districts remain consistent",
    ],
    upstream: ["interval-merge"],
    downstream: ["chrono-split"],
  },
  "chrono-split": {
    id: "chrono-split",
    view: "data",
    layer: "Leakage Prevention",
    title: "Chronological Split & Boundary Purge",
    subtitle: "70% Train / 15% Val / 15% Test · Purges crossing labels",
    status: "Implemented (src/data/split_data.py)",
    tech: ["Chronological Dates", "Boundary Purge", "DataValidationError"],
    summary:
      "Partitions distinct forecast weeks chronologically so all districts in a week stay together, then purges training rows whose target_date falls at or after validation_start (and validation rows crossing test_start).",
    details: [
      "Guarantees zero future target leakage across train, validation, and test boundaries",
      "Supports explicit ISO validation_start and test_start overrides in configs/data.yaml",
      "Logs exact forecast and target date intervals plus purged_rows count in metadata",
    ],
    upstream: ["feature-eng"],
    downstream: ["quantile-thresholds"],
  },
  "quantile-thresholds": {
    id: "quantile-thresholds",
    view: "training",
    layer: "Target Labeling",
    title: "Training-Only Frozen Quantiles",
    subtitle: "50th & 80th percentiles on training next_week_cases",
    status: "Implemented (src/features/create_target.py)",
    tech: ["0.50 / 0.80 Quantiles", "LOW / MEDIUM / HIGH", "target_thresholds.json"],
    summary:
      "Fits LOW (<=50th pct), MEDIUM (50th-80th pct), and HIGH (>80th pct) class boundaries strictly on training targets, then freezes them across validation, test, and local inference.",
    details: [
      "Validation and test periods never recalculate case quantiles",
      "Raises DataValidationError if thresholds collapse or any risk class is absent in training",
      "Inside tuning CV, QuantileClassifier re-fits fold thresholds strictly per training fold",
    ],
    upstream: ["chrono-split"],
    downstream: ["sklearn-pipeline"],
  },
  "sklearn-pipeline": {
    id: "sklearn-pipeline",
    view: "training",
    layer: "Preprocessing Contract",
    title: "ColumnTransformer Pipeline",
    subtitle: "Median imputer · OneHotEncoder · LogReg-only scaler",
    status: "Implemented (src/models/train.py)",
    tech: ["ColumnTransformer", "SimpleImputer(median)", "OneHotEncoder(ignore)"],
    summary:
      "Encapsulates numeric median imputation, conditional StandardScaler (Logistic Regression only), and categorical OneHotEncoder(handle_unknown='ignore') inside each estimator Pipeline.",
    details: [
      "Tree models (Random Forest & XGBoost) skip feature scaling while reusing median imputation",
      "Fitted strictly during pipeline fit() so validation/test statistics never leak",
      "Enforces fixed class integer encoding 0: LOW, 1: MEDIUM, 2: HIGH",
    ],
    upstream: ["quantile-thresholds"],
    downstream: ["model-benchmark"],
  },
  "model-benchmark": {
    id: "model-benchmark",
    view: "training",
    layer: "Training & Tuning",
    title: "3-Model Benchmark & Balancing",
    subtitle: "LogReg · Random Forest · XGBoost (balanced weights)",
    status: "Implemented (pipelines/training_pipeline.py)",
    tech: ["Scikit-learn", "XGBoost (hist)", "TimeSeriesSplit Tuning"],
    summary:
      "Trains Logistic Regression, Random Forest, and XGBoost on identical splits using balanced class/sample weights (no synthetic oversampling) and selects winner by Validation Macro F1.",
    details: [
      "Selected champion in repo report: xgboost (Validation f1_macro: 0.7612)",
      "Optional RandomizedSearchCV with grouped chronological TimeSeriesSplit and purged folds",
      "Fixed random_state: 42 across config for reproducible CPU runs",
    ],
    upstream: ["sklearn-pipeline"],
    downstream: ["mlflow-bundle"],
  },
  "mlflow-bundle": {
    id: "mlflow-bundle",
    view: "training",
    layer: "Tracking & Provenance",
    title: "MLflow Archive & Versioned Bundle",
    subtitle: "best_model.joblib + JSON schemas · Zero runtime server",
    status: "Implemented (Historical mlruns archived · Local bundle active)",
    tech: ["MLflow (Historical)", "Joblib", "SHA-256 Data Digest", "JSON Metadata"],
    summary:
      "Current training persists a self-contained best_model.joblib bundle plus feature_schema.json, target_thresholds.json, and model_metadata.json; historical mlflow/ and mlruns/ records are preserved for audit.",
    details: [
      "Records processed_data_sha256 and resolved library versions (numpy, pandas, sklearn, xgboost, joblib)",
      "Pytest verifies training & prediction succeed with mlflow, fastapi, evidently, and dvc absent",
      "Atomic write via .tmp rename prevents corrupted partial model artifacts",
    ],
    upstream: ["model-benchmark"],
    downstream: ["test-eval"],
  },
  "test-eval": {
    id: "test-eval",
    view: "inference",
    layer: "Held-Out Audit",
    title: "Single-Pass Held-Out Evaluation",
    subtitle: "Test Macro F1: 0.7888 · HIGH-Risk Recall: 84.37%",
    status: "Recorded Result (reports/model_report.md · v20260926T042125Z-8605deab)",
    tech: ["f1_macro", "HIGH Recall", "OVR ROC-AUC", "Confusion Matrix"],
    summary:
      "Only after validation selects the single champion model does the pipeline score the untouched held-out test set once, emitting JSON reports and confusion matrix PNGs.",
    details: [
      "Validation Macro F1: 0.7612 -> Final Test Macro F1: 0.7888 -> HIGH Recall: 0.8437",
      "Prevents iterative threshold or hyperparameter overfitting on test labels",
      "Outputs best_model_test.json, classification report JSON, and confusion matrix figure",
    ],
    upstream: ["mlflow-bundle"],
    downstream: ["risk-predictor"],
  },
  "risk-predictor": {
    id: "risk-predictor",
    view: "inference",
    layer: "Inference Contract",
    title: "RiskPredictor Schema Guard",
    subtitle: "23-column check · Integer/weather gates · Class probabilities",
    status: "Implemented (src/models/predict.py)",
    tech: ["RiskPredictor", "District Normalization", "Weather Gate"],
    summary:
      "Loads best_model.joblib locally without any HTTP server, validates exact feature names, finite bounds, integer case counts, and complete observed weather when required.",
    details: [
      "Normalizes district aliases (e.g. NuwaraEliya -> Nuwara Eliya) consistently with cleaning",
      "Rejects extra, missing, negative count, or out-of-range calendar inputs cleanly",
      "Requires engineered week-t history built by build_features (not raw daily weather)",
    ],
    upstream: ["test-eval"],
    downstream: ["local-output"],
  },
  "local-output": {
    id: "local-output",
    view: "inference",
    layer: "Local Prediction",
    title: "CLI / Python Risk Output",
    subtitle: "Next-week class, class probabilities & model_version",
    status: "Implemented (Academic Prototype · No HTTP API)",
    tech: ["Python API", "prediction_example.json", "Academic Disclaimer"],
    summary:
      "Returns the predicted next-week relative risk class (LOW, MEDIUM, HIGH), probability distribution summing to 1.0, and persisted model_version for auditability.",
    details: [
      "Validated end-to-end against reports/prediction_example.json in pytest",
      "Zero external network calls, databases, or background servers required at inference time",
      "Intended strictly as an academic relative-risk prototype rather than a medical system",
    ],
    upstream: ["risk-predictor"],
    downstream: [],
  },
};

export const DENGUE_PIPELINE_STAGES = [
  {
    step: "01",
    name: "Raw CSV Ingestion",
    status: "Implemented",
    technologies: ["Pandas", "PyYAML", "configs/data.yaml"],
    input: "sri_lanka_dengue_weekly.csv (25,766 rows), weatherData.csv (142,371 obs), locationData.csv",
    output: "Normalized headers, validated non-negative counts, and canonical district aliases",
    description:
      "Loads immutable CSV inputs, normalizes header punctuation, enforces required columns and district normalization (e.g., retaining Kalmunai separately from Ampara), and halts on conflicting duplicates or invalid dates.",
  },
  {
    step: "02",
    name: "Reporting-Interval Merge",
    status: "Implemented",
    technologies: ["pd.merge_asof", "Data Quality Audit", "JSON Report"],
    input: "Clean dengue intervals (Sat-Fri) + daily weather by mapped district",
    output: "data/processed/weekly.csv + reports/metrics/data_quality.json (73.26% match, 18,825 complete weeks)",
    description:
      "Uses backward merge_asof on actual reporting start_date/end_date windows instead of ISO weeks. Requires 7 observed weather days per week so partial rainfall sums never pose as complete weekly totals.",
  },
  {
    step: "03",
    name: "Gap-Aware Lag Features",
    status: "Implemented",
    technologies: ["Pandas GroupBy", "build_features.py", "23-Feature Allowlist"],
    input: "Sorted district x start_date weekly records with complete-weather flags",
    output: "cases_lag_1..4, 4/8w rolling means, weather lags, growth rate & calendar features",
    description:
      "Computes historical case lags and rolling means strictly within consecutive 7-day calendar segments so missing weeks (e.g., 2009 6/8-day gaps) invalidate affected lags rather than leaking mismatched shifts.",
  },
  {
    step: "04",
    name: "Chronological Split & Purge",
    status: "Implemented",
    technologies: ["chronological_split", "Boundary Purge", "70/15/15 Weeks"],
    input: "Complete-weather labeled intervals (require_complete_weather: true by default)",
    output: "Non-overlapping train / validation / test DataFrames + purged_rows audit count",
    description:
      "Splits distinct forecast weeks chronologically (70/15/15 default) keeping all districts in each week together, and purges training/validation rows whose t+1 target_date crosses into the next split window.",
  },
  {
    step: "05",
    name: "Training-Only Quantiles",
    status: "Implemented",
    technologies: ["fit_thresholds", "0.50 / 0.80 Quantiles", "target_thresholds.json"],
    input: "Training split next_week_cases counts only",
    output: "Frozen LOW / MEDIUM / HIGH cutoff values applied uniformly across splits",
    description:
      "Computes the 50th and 80th percentile case thresholds strictly from training targets, then classifies validation and test targets using those frozen thresholds without recalculating future quantiles.",
  },
  {
    step: "06",
    name: "Comparable Model Training",
    status: "Implemented",
    technologies: ["Scikit-learn", "XGBoost", "Balanced Class Weights", "Historical MLflow"],
    input: "23 allowlisted features + encoded 0/1/2 training labels",
    output: "Fitted Logistic Regression, Random Forest, and XGBoost Pipelines + validation_comparison.json",
    description:
      "Fits ColumnTransformer median imputation and OneHotEncoding inside each Pipeline (scaling only Logistic Regression), applying balanced class/sample weights without synthetic oversampling.",
  },
  {
    step: "07",
    name: "Single-Pass Test & Bundle",
    status: "Implemented",
    technologies: ["Validation f1_macro", "Joblib", "SHA-256 Metadata"],
    input: "Highest Validation Macro F1 pipeline (xgboost · 0.7612) + untouched test split",
    output: "best_model.joblib + best_model_test.json (Test Macro F1: 0.7888, HIGH Recall: 84.37%)",
    description:
      "Evaluates the selected champion model exactly once on the held-out test period, logs confusion matrices and OVR AUC, and atomically writes best_model.joblib alongside schema and SHA-256 data provenance.",
  },
  {
    step: "08",
    name: "Local Contract Inference",
    status: "Implemented",
    technologies: ["RiskPredictor", "Schema Validation", "Python CLI/Module"],
    input: "Saved best_model.joblib + district & week-t engineered feature dictionary",
    output: "Predicted risk_class (LOW/MEDIUM/HIGH), probabilities, and model_version",
    description:
      "Validates exact 23-column feature conformance, finite bounds, integer case counts, and required observed weather before running local CPU prediction with zero network or server dependencies.",
  },
];
