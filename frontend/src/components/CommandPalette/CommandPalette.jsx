import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  OWNER,
  NAV_LINKS,
  PROJECTS,
  CERTIFICATIONS,
} from "../../constants/data";
import { useHaptics } from "../../hooks/useHaptics";
import styles from "./CommandPalette.module.css";

const SECTION_ICONS = {
  home: "⌂",
  about: "◈",
  education: "🎓",
  projects: "⚡",
  skills: "🛠",
  experience: "💼",
  certifications: "🏅",
  contact: "✉",
};

export default function CommandPalette({
  isOpen,
  onOpen,
  onClose,
  theme,
  toggleTheme,
  onOpenResume,
  onOpenAi,
  onSelectProjectFilter,
  onOpenLankaArch,
  hideLauncher = false,
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [toastMsg, setToastMsg] = useState("");

  const inputRef = useRef(null);
  const listRef = useRef(null);
  const { triggerTapHaptic, triggerSwitchHaptic, triggerSuccessHaptic } =
    useHaptics();

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? "" : prev));
    }, 2000);
  }, []);

  const scrollToSection = useCallback(
    (id) => {
      onClose();
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      });
    },
    [onClose]
  );

  const handleAction = useCallback(
    (action) => {
      triggerTapHaptic();
      switch (action.type) {
        case "scroll":
          scrollToSection(action.target);
          break;
        case "resume":
          onClose();
          onOpenResume?.();
          break;
        case "ai":
          onClose();
          onOpenAi?.();
          break;
        case "theme":
          triggerSwitchHaptic();
          toggleTheme?.();
          showToast(`Switched to ${theme === "dark" ? "light" : "dark"} mode`);
          break;
        case "copy-email":
          navigator.clipboard?.writeText(OWNER.email).then(() => {
            triggerSuccessHaptic();
            showToast(`Copied ${OWNER.email}`);
          });
          break;
        case "url":
          window.open(action.target, "_blank", "noopener,noreferrer");
          onClose();
          break;
        case "project-filter":
          onSelectProjectFilter?.(action.target);
          scrollToSection("projects");
          break;
        case "arch":
          onClose();
          onOpenLankaArch?.();
          break;
        default:
          break;
      }
    },
    [
      onClose,
      onOpenAi,
      onOpenLankaArch,
      onOpenResume,
      onSelectProjectFilter,
      scrollToSection,
      showToast,
      theme,
      toggleTheme,
      triggerSuccessHaptic,
      triggerSwitchHaptic,
      triggerTapHaptic,
    ]
  );

  const allCommands = useMemo(() => {
    const quickActions = [
      {
        id: "action-resume",
        group: "Actions",
        icon: "📄",
        title: "Preview CV / Resume",
        subtitle: "Open interactive PDF & printable resume modal",
        keywords: "cv resume pdf download print",
        shortcut: "CV",
        run: () => handleAction({ type: "resume" }),
      },
      {
        id: "action-ai",
        group: "Actions",
        icon: "✨",
        title: "Open Ask Nisadu AI",
        subtitle: "Launch the Portfolio Copilot Q&A assistant",
        keywords: "ai assistant ask chat copilot question",
        shortcut: "AI",
        run: () => handleAction({ type: "ai" }),
      },
      {
        id: "action-theme",
        group: "Actions",
        icon: theme === "dark" ? "☀" : "☾",
        title: `Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`,
        subtitle: "Toggle Aurora Glass color theme",
        keywords: "theme dark light mode appearance color",
        shortcut: "T",
        run: () => handleAction({ type: "theme" }),
      },
      {
        id: "action-copy-email",
        group: "Actions",
        icon: "📋",
        title: "Copy Email Address",
        subtitle: OWNER.email,
        keywords: "email mail copy contact address",
        shortcut: "E",
        run: () => handleAction({ type: "copy-email" }),
      },
      {
        id: "action-lanka-arch",
        group: "Actions",
        icon: "🏗️",
        title: "Inspect Lanka MicroJob Architecture",
        subtitle: "Open interactive AWS EC2 / k3s / RDS architecture modal",
        keywords: "architecture diagram k3s aws lanka microjob modal",
        run: () => handleAction({ type: "arch" }),
      },
      {
        id: "action-filter-cloud",
        group: "Actions",
        icon: "☁️",
        title: "Filter Projects: Cloud & DevOps",
        subtitle: "Show Lanka MicroJob & CloudOps SRE Platform",
        keywords: "filter cloud devops aws terraform kubernetes",
        run: () =>
          handleAction({ type: "project-filter", target: "cloud-devops" }),
      },
      {
        id: "action-filter-ml",
        group: "Actions",
        icon: "🧠",
        title: "Filter Projects: Machine Learning & AI",
        subtitle: "Show Dengue MLOps & Lanka Travel Planner",
        keywords: "filter ml ai machine learning dengue travel gemini",
        run: () => handleAction({ type: "project-filter", target: "ml-ai" }),
      },
      {
        id: "action-github",
        group: "Links",
        icon: "↗",
        title: "Open GitHub Profile",
        subtitle: OWNER.github,
        keywords: "github git code repos nisa2003-ops",
        run: () => handleAction({ type: "url", target: OWNER.github }),
      },
      {
        id: "action-linkedin",
        group: "Links",
        icon: "↗",
        title: "Open LinkedIn Profile",
        subtitle: "Connect with Nisadu Nimsitha",
        keywords: "linkedin profile social network",
        run: () => handleAction({ type: "url", target: OWNER.linkedin }),
      },
    ];

    const navCommands = NAV_LINKS.map((link) => ({
      id: `nav-${link.id}`,
      group: "Navigation",
      icon: SECTION_ICONS[link.id] || "→",
      title: `Go to ${link.label}`,
      subtitle: `Scroll to #${link.id} section`,
      keywords: `navigate jump section ${link.label} ${link.id}`,
      run: () => handleAction({ type: "scroll", target: link.id }),
    }));

    const projectCommands = PROJECTS.map((proj) => ({
      id: `proj-${proj.id}`,
      group: "Projects",
      icon: proj.mockupIcon || "⚡",
      title: proj.title,
      subtitle: proj.tags.slice(0, 4).join(" · "),
      keywords: `${proj.title} ${proj.description} ${proj.tags.join(" ")} ${(proj.moreTags || []).join(" ")}`,
      run: () =>
        proj.demo
          ? handleAction({ type: "url", target: proj.demo })
          : proj.github
            ? handleAction({ type: "url", target: proj.github })
            : handleAction({ type: "scroll", target: "projects" }),
    }));

    const certCommands = CERTIFICATIONS.map((cert) => ({
      id: `cert-${cert.id}`,
      group: "Certifications",
      icon: "🏅",
      title: cert.title,
      subtitle: `${cert.platform} · ${cert.date}`,
      keywords: `${cert.title} ${cert.platform} ${cert.skills.join(" ")}`,
      run: () => handleAction({ type: "url", target: cert.credentialUrl }),
    }));

    return [...quickActions, ...navCommands, ...projectCommands, ...certCommands];
  }, [handleAction, theme]);

  const commandItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allCommands.slice(0, 14);
    }
    const words = q.split(/\s+/);
    return allCommands.filter((cmd) => {
      const haystack = `${cmd.title} ${cmd.subtitle} ${cmd.group} ${cmd.keywords}`.toLowerCase();
      return words.every((w) => haystack.includes(w));
    });
  }, [allCommands, query]);

  useEffect(() => {
    if (!isOpen) return;
    setActiveIndex(0);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector(
      `[data-index="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        triggerTapHaptic();
        onClose();
        return;
      }

      if (commandItems.length > 0) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setActiveIndex((prev) => (prev + 1) % commandItems.length);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setActiveIndex(
            (prev) => (prev - 1 + commandItems.length) % commandItems.length
          );
        } else if (e.key === "Enter") {
          e.preventDefault();
          const selected = commandItems[activeIndex];
          selected?.run();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, commandItems, isOpen, onClose, triggerTapHaptic]);

  if (!isOpen) {
    if (hideLauncher || typeof document === "undefined") return null;
    return createPortal(
      <button
        type="button"
        className={styles.leftLauncher}
        onClick={() => {
          triggerTapHaptic();
          onOpen?.();
        }}
        aria-label="Open Command Palette (Ctrl+K)"
        title="Command Palette (Ctrl+K)"
      >
        <span className={styles.launcherGlow} aria-hidden="true" />
        <span className={styles.launcherIconWrap} aria-hidden="true">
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
          <span className={styles.launcherSparkDot} />
        </span>
        <span className={styles.launcherExpand}>
          <span className={styles.launcherText}>Command Palette</span>
          <kbd className={styles.launcherKbd}>Ctrl K</kbd>
        </span>
      </button>,
      document.body
    );
  }

  const groupedCommands = [];
  let flatIdx = 0;
  for (const item of commandItems) {
    let groupObj = groupedCommands.find((g) => g.group === item.group);
    if (!groupObj) {
      groupObj = { group: item.group, items: [] };
      groupedCommands.push(groupObj);
    }
    groupObj.items.push({ ...item, flatIndex: flatIdx });
    flatIdx += 1;
  }

  return createPortal(
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          triggerTapHaptic();
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div className={styles.palette}>
        <div className={styles.ambientGlow} aria-hidden="true" />

        {/* ── Top Header ── */}
        <div className={styles.header}>
          <div className={styles.titleBadgeRow}>
            <span className={styles.headerBadge}>⌘ Command Palette</span>
            <span className={styles.tabHint}>Quick Jump &amp; Actions</span>
          </div>

          <button
            type="button"
            className={styles.escBtn}
            onClick={() => {
              triggerTapHaptic();
              onClose();
            }}
            aria-label="Close command palette"
          >
            ESC
          </button>
        </div>

        {/* ── Search Input ── */}
        <div className={styles.inputRow}>
          <span className={styles.inputIcon} aria-hidden="true">
            ›_
          </span>
          <input
            ref={inputRef}
            type="text"
            className={styles.input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, project, skill, or certification..."
            aria-label="Search commands, projects, and certifications"
          />
          {query && (
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => {
                triggerTapHaptic();
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* ── Toast Feedback ── */}
        {toastMsg && (
          <div className={styles.toast} role="status">
            ✓ {toastMsg}
          </div>
        )}

        {/* ── Command Results ── */}
        <div className={styles.body} ref={listRef}>
          {groupedCommands.length > 0 ? (
            <div role="listbox" aria-label="Command results">
              {groupedCommands.map((group) => (
                <div key={group.group} className={styles.group}>
                  <div className={styles.groupLabel}>{group.group}</div>
                  {group.items.map((item) => {
                    const isActive = item.flatIndex === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        data-index={item.flatIndex}
                        className={`${styles.item} ${isActive ? styles.itemActive : ""}`}
                        onMouseEnter={() => setActiveIndex(item.flatIndex)}
                        onClick={() => item.run()}
                      >
                        <span className={styles.itemIcon} aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className={styles.itemText}>
                          <span className={styles.itemTitle}>{item.title}</span>
                          <span className={styles.itemSub}>{item.subtitle}</span>
                        </span>
                        {item.shortcut ? (
                          <kbd className={styles.itemKbd}>{item.shortcut}</kbd>
                        ) : (
                          <span className={styles.itemEnter} aria-hidden="true">
                            ↵
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              No matching commands for “{query}”. Try searching for AWS, k3s,
              Terraform, CV, or Projects.
            </div>
          )}
        </div>

        {/* ── Footer Legend ── */}
        <footer className={styles.footer}>
          <div className={styles.footerKeys}>
            <span>
              <kbd>↑</kbd> <kbd>↓</kbd> Navigate
            </span>
            <span>
              <kbd>↵</kbd> Select
            </span>
            <span>
              <kbd>Esc</kbd> Close
            </span>
          </div>
          <span className={styles.footerBrand}>Nisadu · Command Palette</span>
        </footer>
      </div>
    </div>,
    document.body
  );
}
