import styles from "./visuals.module.css";

export default function ArchitectureInspector({ node }) {
  if (!node) return null;

  return (
    <div className={styles.archInspector} role="status" aria-live="polite">
      <div className={styles.archInspectorHead}>
        <strong className={styles.archInspectorTitle}>{node.title}</strong>
        <span className={styles.archInspectorMeta}>{node.meta}</span>
      </div>

      {(node.flowIn || node.flowOut) && (
        <div className={styles.archFlowStrip}>
          {node.flowIn && (
            <span>
              <strong>In:</strong> {node.flowIn}
            </span>
          )}
          {node.flowIn && node.flowOut && (
            <span className={styles.archFlowArrow} aria-hidden="true">→</span>
          )}
          {node.flowOut && (
            <span>
              <strong>Out:</strong> {node.flowOut}
            </span>
          )}
        </div>
      )}

      <p className={styles.archInspectorBody}>{node.detail}</p>

      {Array.isArray(node.specs) && node.specs.length > 0 && (
        <ul className={styles.archInspectorSpecs}>
          {node.specs.map((spec) => (
            <li key={spec}>{spec}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
