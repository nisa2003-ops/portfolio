import { memo } from "react";
import { createPortal } from "react-dom";
import { useHaptics } from "../../hooks/useHaptics";
import styles from "./FloatingLaunchers.module.css";

function FloatingLaunchers({ isAiOpen, isPaletteOpen, onOpenAi, onOpenPalette }) {
  const { triggerTapHaptic } = useHaptics();

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {!isAiOpen && (
        <button
          type="button"
          className={styles.aiLauncher}
          onClick={() => {
            triggerTapHaptic();
            onOpenAi?.();
          }}
          aria-label="Open Portfolio AI Assistant"
          title="Ask Portfolio AI"
        >
          <span className={styles.aiGlow} aria-hidden="true" />
          <span className={styles.aiIconWrap} aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.launcherSvg}
            >
              <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
              <path d="M5 19l.8 2.2L8 22l-2.2.8L5 25l-.8-2.2L2 22l2.2-.8L5 19z" transform="translate(0 -3)" />
            </svg>
            <span className={styles.aiDot} />
          </span>
          <span className={styles.launcherExpand}>
            <span className={styles.launcherText}>Ask Nisadu AI</span>
            <span className={styles.aiTag}>AI</span>
          </span>
        </button>
      )}

      {!isPaletteOpen && (
        <button
          type="button"
          className={styles.paletteLauncher}
          onClick={() => {
            triggerTapHaptic();
            onOpenPalette?.();
          }}
          aria-label="Open Command Palette (Ctrl+K)"
          title="Command Palette (Ctrl+K)"
        >
          <span className={styles.paletteGlow} aria-hidden="true" />
          <span className={styles.paletteIconWrap} aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.launcherSvg}
            >
              <path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
            </svg>
            <span className={styles.paletteSparkDot} />
          </span>
          <span className={styles.launcherExpand}>
            <span className={styles.launcherText}>Command Palette</span>
            <kbd className={styles.launcherKbd}>Ctrl K</kbd>
          </span>
        </button>
      )}
    </>,
    document.body
  );
}

export default memo(FloatingLaunchers);
