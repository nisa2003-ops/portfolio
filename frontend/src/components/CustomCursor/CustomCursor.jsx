import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./CustomCursor.module.css";

/**
 * CustomCursor - Fluid Aurora Dot & Trailing Halo
 * - Disabled on touch screens and when prefers-reduced-motion is enabled
 * - Pauses requestAnimationFrame when trailing halo has settled to save CPU/battery
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const haloRef = useRef(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReducedMotion) return;

    setMounted(true);

    let targetX = -100;
    let targetY = -100;
    let haloX = -100;
    let haloY = -100;
    let isVisible = false;
    let isHovering = false;
    let isClicking = false;
    let rafId = null;

    document.body.classList.add("custom-cursor-active");

    const updateClasses = () => {
      if (!haloRef.current) return;
      haloRef.current.classList.toggle(styles.isHovering, isHovering);
      haloRef.current.classList.toggle(styles.isClicking, isClicking);
    };

    const render = () => {
      const dx = targetX - haloX;
      const dy = targetY - haloY;
      haloX += dx * 0.18;
      haloY += dy * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
        dotRef.current.style.opacity = isVisible ? "1" : "0";
      }

      if (haloRef.current) {
        const scale = isClicking ? 0.85 : isHovering ? 1.55 : 1;
        haloRef.current.style.transform = `translate3d(${haloX}px, ${haloY}px, 0) scale(${scale})`;
        haloRef.current.style.opacity = isVisible ? "1" : "0";
      }

      // Stop looping once halo converges to cursor position
      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
        rafId = requestAnimationFrame(render);
      } else {
        haloX = targetX;
        haloY = targetY;
        rafId = null;
      }
    };

    const scheduleRender = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(render);
      }
    };

    const onPointerMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isVisible) isVisible = true;

      const target = e.target;
      const interactive =
        target &&
        target.closest(
          'a, button, [role="button"], [role="tab"], input, select, textarea, summary, [data-spotlight="true"], label'
        );

      const nextHover = Boolean(interactive);
      if (nextHover !== isHovering) {
        isHovering = nextHover;
        updateClasses();
      }
      scheduleRender();
    };

    const onPointerDown = () => {
      isClicking = true;
      updateClasses();
      scheduleRender();
    };

    const onPointerUp = () => {
      isClicking = false;
      updateClasses();
      scheduleRender();
    };

    const onMouseLeave = () => {
      isVisible = false;
      scheduleRender();
    };

    const onMouseEnter = () => {
      isVisible = true;
      scheduleRender();
    };

    const onScroll = () => {
      if (!isVisible) return;
      const elem = document.elementFromPoint(targetX, targetY);
      const interactive =
        elem &&
        elem.closest(
          'a, button, [role="button"], [role="tab"], input, select, textarea, summary, [data-spotlight="true"], label'
        );
      const nextHover = Boolean(interactive);
      if (nextHover !== isHovering) {
        isHovering = nextHover;
        updateClasses();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);
    document.documentElement.addEventListener("mouseenter", onMouseEnter);

    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      document.documentElement.removeEventListener("mouseenter", onMouseEnter);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div ref={dotRef} className={styles.cursorDot} aria-hidden="true" />
      <div ref={haloRef} className={styles.cursorHalo} aria-hidden="true" />
    </>,
    document.body
  );
}
