import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { OWNER } from "../../constants/data";
import { useHaptics } from "../../hooks/useHaptics";
import {
  AI_SUGGESTED_PROMPTS,
  askPortfolioAssistant,
} from "./portfolioAssistant";
import styles from "./PortfolioAI.module.css";

export default function PortfolioAI({
  isOpen,
  onOpen,
  onClose,
  onOpenResume,
  onSelectProjectFilter,
  onOpenLankaArch,
  hideLauncher = false,
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [toastMsg, setToastMsg] = useState("");

  const inputRef = useRef(null);
  const threadEndRef = useRef(null);
  const { triggerTapHaptic, triggerSuccessHaptic } = useHaptics();

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? "" : prev));
    }, 2000);
  }, []);

  const handleAction = useCallback(
    (action) => {
      triggerTapHaptic();
      switch (action.type) {
        case "scroll":
          onClose();
          requestAnimationFrame(() => {
            document
              .getElementById(action.target)
              ?.scrollIntoView({ behavior: "smooth" });
          });
          break;
        case "resume":
          onClose();
          onOpenResume?.();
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
          onClose();
          requestAnimationFrame(() => {
            document
              .getElementById("projects")
              ?.scrollIntoView({ behavior: "smooth" });
          });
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
      onOpenLankaArch,
      onOpenResume,
      onSelectProjectFilter,
      showToast,
      triggerSuccessHaptic,
      triggerTapHaptic,
    ]
  );

  const sendPrompt = useCallback(
    async (text) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;
      triggerTapHaptic();
      setInput("");
      const history = messages.slice(-4).map((m) => ({
        role: m.role,
        text: m.role === "user" ? m.text : m.answer,
      }));
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: "user", text: trimmed },
      ]);
      setLoading(true);
      const reply = await askPortfolioAssistant(trimmed, history);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", ...reply },
      ]);
      setLoading(false);
    },
    [loading, messages, triggerTapHaptic]
  );

  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => inputRef.current?.focus());

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        triggerTapHaptic();
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose, triggerTapHaptic]);

  useEffect(() => {
    if (!isOpen) return;
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  // Top floating interactive AI icon (stacked directly above the Command Palette icon)
  if (!isOpen) {
    if (hideLauncher || typeof document === "undefined") return null;
    return createPortal(
      <button
        type="button"
        className={styles.aiLauncher}
        onClick={() => {
          triggerTapHaptic();
          onOpen?.();
        }}
        aria-label="Open Portfolio AI Assistant"
        title="Ask Portfolio AI"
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
            <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
            <path d="M5 19l.8 2.2L8 22l-2.2.8L5 25l-.8-2.2L2 22l2.2-.8L5 19z" transform="translate(0 -3)" />
          </svg>
          <span className={styles.launcherDot} />
        </span>
        <span className={styles.launcherExpand}>
          <span className={styles.launcherText}>Ask Nisadu AI</span>
          <span className={styles.launcherTag}>AI</span>
        </span>
      </button>,
      document.body
    );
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
      aria-label="Portfolio AI Assistant"
    >
      <section className={styles.panel}>
        <div className={styles.ambientGlow} aria-hidden="true" />

        {/* ── Header ── */}
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.aiAvatar} aria-hidden="true">
              ✨
            </span>
            <div>
              <div className={styles.titleRow}>
                <h2 className={styles.title}>Ask Nisadu AI</h2>
                <span className={styles.statusBadge}>
                  <span className={styles.pulseDot} />
                  Portfolio Copilot
                </span>
              </div>
              <p className={styles.subtitle}>
                Grounded in projects, AWS/K8s certs, and CV data
              </p>
            </div>
          </div>

          <div className={styles.headerActions}>
            {messages.length > 0 && (
              <button
                type="button"
                className={styles.clearChatBtn}
                onClick={() => {
                  triggerTapHaptic();
                  setMessages([]);
                  inputRef.current?.focus();
                }}
              >
                Clear
              </button>
            )}
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => {
                triggerTapHaptic();
                onClose();
              }}
              aria-label="Close AI assistant"
            >
              ✕
            </button>
          </div>
        </header>

        {toastMsg && (
          <div className={styles.toast} role="status">
            ✓ {toastMsg}
          </div>
        )}

        {/* ── Conversation Body ── */}
        <div className={styles.body}>
          {messages.length === 0 ? (
            <div className={styles.welcome}>
              <p className={styles.welcomeText}>
                Ask anything about <strong>{OWNER.name}</strong>’s Cloud &amp;
                DevOps architectures, Kubernetes/Terraform work, MLOps
                pipelines, or internship availability.
              </p>
              <div className={styles.promptGrid}>
                {AI_SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className={styles.promptChip}
                    onClick={() => sendPrompt(prompt)}
                  >
                    <span>✨</span>
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className={styles.thread}>
              {messages.map((msg) =>
                msg.role === "user" ? (
                  <div key={msg.id} className={styles.userBubble}>
                    {msg.text}
                  </div>
                ) : (
                  <article key={msg.id} className={styles.aiCard}>
                    <div className={styles.aiCardHeader}>
                      <h3 className={styles.aiCardTitle}>{msg.title}</h3>
                      <span className={styles.sourceBadge}>
                        {msg.source === "live-ai" ? "Live AI" : "Grounded"}
                      </span>
                    </div>
                    <p className={styles.aiAnswer}>{msg.answer}</p>

                    {msg.highlights && msg.highlights.length > 0 && (
                      <ul className={styles.aiHighlights}>
                        {msg.highlights.map((h, idx) => (
                          <li key={idx}>{h}</li>
                        ))}
                      </ul>
                    )}

                    {msg.actions && msg.actions.length > 0 && (
                      <div className={styles.aiActions}>
                        {msg.actions.map((act, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className={styles.aiActionBtn}
                            onClick={() => handleAction(act)}
                          >
                            {act.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                )
              )}

              {loading && (
                <div className={styles.loadingCard}>
                  <span className={styles.pulseDot} />
                  <span>Thinking from portfolio knowledge base...</span>
                </div>
              )}

              <div ref={threadEndRef} />
            </div>
          )}
        </div>

        {/* ── Quick chips bar when thread is active ── */}
        {messages.length > 0 && (
          <div className={styles.quickBar}>
            {AI_SUGGESTED_PROMPTS.slice(0, 3).map((prompt) => (
              <button
                key={prompt}
                type="button"
                className={styles.quickChip}
                onClick={() => sendPrompt(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* ── Input Form ── */}
        <form
          className={styles.inputBar}
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
        >
          <input
            ref={inputRef}
            type="text"
            className={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about CloudOps, k3s, certifications, or CV..."
            aria-label="Ask Nisadu AI a question"
          />
          <button
            type="submit"
            className={styles.sendBtn}
            disabled={loading || !input.trim()}
          >
            {loading ? "..." : "Ask ↑"}
          </button>
        </form>
      </section>
    </div>,
    document.body
  );
}
