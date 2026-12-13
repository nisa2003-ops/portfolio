import { memo, useState, useEffect, useCallback } from "react";
import { NAV_LINKS } from "../../constants/data";
import { useHaptics } from "../../hooks/useHaptics";
import styles from "./Navbar.module.css";

function getScrollBehavior() {
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "auto";
  }
  return "smooth";
}

function Navbar({ theme, toggleTheme, onOpenResume, onNavigateSection, isCaseStudy = false }) {
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { triggerTapHaptic, triggerSwitchHaptic } = useHaptics();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (isCaseStudy) {
      setActive("projects");
      return undefined;
    }

    const sections = NAV_LINKS.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (sections.length === 0) return undefined;

    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        }),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, [isCaseStudy]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const scrollTo = useCallback(
    (id) => {
      setMenuOpen(false);
      if (onNavigateSection) {
        onNavigateSection(id);
        return;
      }
      document.getElementById(id)?.scrollIntoView({ behavior: getScrollBehavior() });
    },
    [onNavigateSection]
  );

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ""}`} aria-label="Main navigation">
      <div className={styles.inner}>
        <button
          type="button"
          className={styles.logo}
          onClick={() => {
            triggerTapHaptic();
            if (onNavigateSection) {
              onNavigateSection("home");
            } else {
              window.scrollTo({ top: 0, behavior: getScrollBehavior() });
            }
          }}
          aria-label="Back to top"
        >
          Nisadu
        </button>

        <div className={styles.links}>
          {NAV_LINKS.map(({ label, id }) => (
            <button
              type="button"
              key={id}
              className={`${styles.link} ${active === id ? styles.linkActive : ""}`}
              onClick={() => {
                triggerTapHaptic();
                scrollTo(id);
              }}
              aria-current={active === id ? "page" : undefined}
            >
              {label}
            </button>
          ))}
          {onOpenResume && (
            <button
              type="button"
              className={styles.cvDockBtn}
              onClick={() => {
                triggerTapHaptic();
                onOpenResume();
              }}
              title="Preview CV in-browser without download"
            >
              CV
            </button>
          )}
          <button
            type="button"
            className={styles.themeBtn}
            onClick={() => {
              triggerSwitchHaptic();
              toggleTheme();
            }}
            aria-label="Toggle theme"
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
        </div>

        <div className={styles.mobileRight}>
          <button
            type="button"
            className={styles.themeBtn}
            onClick={() => {
              triggerSwitchHaptic();
              toggleTheme();
            }}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
          <button
            type="button"
            className={styles.hamburger}
            onClick={() => {
              triggerTapHaptic();
              setMenuOpen((prev) => !prev);
            }}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            <span className={`${styles.bar} ${menuOpen ? styles.bar1Open : ""}`} />
            <span className={`${styles.bar} ${menuOpen ? styles.barHide : ""}`} />
            <span className={`${styles.bar} ${menuOpen ? styles.bar3Open : ""}`} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-navigation" className={styles.mobileMenu}>
          {NAV_LINKS.map(({ label, id }) => (
            <button
              type="button"
              key={id}
              className={`${styles.mobileLink} ${active === id ? styles.mobileLinkActive : ""}`}
              onClick={() => {
                triggerTapHaptic();
                scrollTo(id);
              }}
              aria-current={active === id ? "page" : undefined}
            >
              {label}
            </button>
          ))}
          {onOpenResume && (
            <button
              type="button"
              className={styles.mobileCvBtn}
              onClick={() => {
                triggerTapHaptic();
                setMenuOpen(false);
                onOpenResume();
              }}
            >
              📄 Preview CV / Resume
            </button>
          )}
        </div>
      )}
    </nav>
  );
}

export default memo(Navbar);
