import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./ScrollProgress.module.css";

export default function ScrollProgress() {
  const barRef = useRef(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return undefined;

    let rafId = null;

    const updateScroll = () => {
      rafId = null;
      if (!barRef.current) return;

      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight || document.documentElement.clientHeight || 1;
      const scrollHeight = docHeight - winHeight;

      const ratio = scrollHeight > 0 ? Math.min(1, Math.max(0, scrollTop / scrollHeight)) : 0;
      barRef.current.style.transform = `scaleX(${ratio})`;
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    updateScroll();

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [mounted]);

  if (!mounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div className={styles.progressContainer} aria-hidden="true">
      <div className={styles.trackRail} />
      <div ref={barRef} className={styles.progressBar} />
    </div>,
    document.body
  );
}
