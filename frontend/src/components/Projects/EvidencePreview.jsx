import { useState, useEffect } from "react";
import styles from "./EvidencePreview.module.css";

export function EvidenceThumb({ src, alt, pathLabel, onLoaded }) {
  const [status, setStatus] = useState("loading"); // loading | loaded | error

  return (
    <div className={styles.thumbFrame}>
      {src && status !== "error" && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={`${styles.thumbImg} ${status === "loaded" ? styles.thumbImgVisible : styles.thumbImgHidden}`}
          onLoad={() => {
            setStatus("loaded");
            onLoaded?.(src);
          }}
          onError={() => setStatus("error")}
        />
      )}

      {status !== "loaded" && (
        <div className={styles.placeholderBox}>
          <span className={styles.placeholderBadge}>Evidence Placeholder</span>
          <code className={styles.placeholderPath}>{pathLabel || src}</code>
          <span className={styles.enlargeHint}>Upload to frontend/public/evidence/</span>
        </div>
      )}

      {status === "loaded" && (
        <span className={styles.zoomBadge} aria-hidden="true">
          Enlarge ⤢
        </span>
      )}
    </div>
  );
}

export function EvidenceLightbox({ item, onClose }) {
  const [imgStatus, setImgStatus] = useState("loading");

  useEffect(() => {
    setImgStatus("loading");
  }, [item?.src]);

  useEffect(() => {
    if (!item) return undefined;
    const onEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="evidence-lightbox-heading"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3 id="evidence-lightbox-heading" className={styles.modalTitle}>
            {item.title}
          </h3>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close evidence preview"
          >
            ✕
          </button>
        </div>

        <div className={styles.modalBody}>
          {item.src && imgStatus !== "error" && (
            <img
              src={item.src}
              alt={item.title}
              className={`${styles.modalImg} ${imgStatus === "loaded" ? styles.thumbImgVisible : styles.thumbImgHidden}`}
              onLoad={() => setImgStatus("loaded")}
              onError={() => setImgStatus("error")}
            />
          )}

          {imgStatus !== "loaded" && (
            <div className={styles.modalPlaceholderNote}>
              <span className={styles.placeholderBadge}>Screenshot Upload Pending</span>
              <p className={styles.modalDesc}>
                Place the capture at <code>frontend/public{item.src}</code> to display it here automatically.
              </p>
            </div>
          )}

          {item.detail && <p className={styles.modalDesc}>{item.detail}</p>}
        </div>
      </div>
    </div>
  );
}
