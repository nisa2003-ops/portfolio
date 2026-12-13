import { lazy, Suspense, useState, useEffect, useCallback } from "react";
import "./index.css";
import { useTheme } from "./hooks/useTheme";
import { useSpotlight } from "./hooks/useSpotlight";
import { PROJECTS } from "./constants/data";

import ScrollProgress from "./components/ScrollProgress/ScrollProgress";
import CustomCursor from "./components/CustomCursor/CustomCursor";
import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import About from "./components/About/About";
import Education from "./components/Education/Education";
import Projects from "./components/Projects/Projects";
import Skills from "./components/Skills/Skills";
import Experience from "./components/Experience/Experience";
import Certifications from "./components/Certifications/Certifications";
import Contact from "./components/Contact/Contact";
import Footer from "./components/Footer/Footer";
import FloatingLaunchers from "./components/FloatingLaunchers/FloatingLaunchers";

const ProjectCaseStudy = lazy(() => import("./components/Projects/ProjectCaseStudy"));
const ArchitectureModal = lazy(() => import("./components/Projects/ArchitectureModal"));
const ResumeModal = lazy(() => import("./components/ResumeModal/ResumeModal"));
const CommandPalette = lazy(() => import("./components/CommandPalette/CommandPalette"));
const PortfolioAI = lazy(() => import("./components/PortfolioAI/PortfolioAI"));

const DEFAULT_TITLE = "Nisadu Nimsitha · Portfolio";
const DEFAULT_DESC =
  "Nisadu Nimsitha - Computer Science undergraduate focused on cloud, DevOps, networking and backend systems, with machine learning projects.";
const BASE_URL = "https://nisadu-nimsitha.vercel.app";

function extractProjectSlug(pathname) {
  const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
  return match ? match[1] : null;
}

function getScrollBehavior() {
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "auto";
  }
  return "smooth";
}

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [hasOpenedResume, setHasOpenedResume] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [hasOpenedPalette, setHasOpenedPalette] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [hasOpenedAi, setHasOpenedAi] = useState(false);
  const [projectFilter, setProjectFilter] = useState("all");
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);
  const [hasOpenedArch, setHasOpenedArch] = useState(false);
  const [archProjectId, setArchProjectId] = useState("lanka-microjob");
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== "undefined" ? window.location.pathname : "/"
  );
  useSpotlight();

  const caseStudySlug = extractProjectSlug(currentPath);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsAiOpen(false);
        setHasOpenedPalette(true);
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Update document title, meta description & canonical URL per route
  useEffect(() => {
    const matchedProject = caseStudySlug
      ? PROJECTS.find((p) => p.slug === caseStudySlug)
      : null;

    document.title = matchedProject
      ? `${matchedProject.title} · Nisadu Nimsitha`
      : DEFAULT_TITLE;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        matchedProject
          ? matchedProject.shortDescription || matchedProject.description
          : DEFAULT_DESC
      );
    }

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute(
        "href",
        matchedProject ? `${BASE_URL}${matchedProject.route}` : `${BASE_URL}/`
      );
    }
  }, [caseStudySlug]);

  const navigateToCaseStudy = useCallback((route) => {
    if (!route) return;
    window.history.pushState({}, "", route);
    setCurrentPath(route);
    window.scrollTo({ top: 0, behavior: getScrollBehavior() });
  }, []);

  const navigateToSection = useCallback(
    (sectionId = "projects") => {
      const behavior = getScrollBehavior();
      if (caseStudySlug) {
        window.history.pushState({}, "", "/");
        setCurrentPath("/");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (sectionId === "home") {
              window.scrollTo({ top: 0, behavior });
            } else {
              document.getElementById(sectionId)?.scrollIntoView({ behavior });
            }
          });
        });
      } else if (sectionId === "home") {
        window.scrollTo({ top: 0, behavior });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior });
      }
    },
    [caseStudySlug]
  );

  const handleBackToProjects = useCallback(
    () => navigateToSection("projects"),
    [navigateToSection]
  );

  const handleOpenArchitecture = useCallback((slug = "lanka-microjob") => {
    setArchProjectId(slug);
    setHasOpenedArch(true);
    setIsArchModalOpen(true);
  }, []);

  const handleCloseArchitecture = useCallback(() => setIsArchModalOpen(false), []);

  const handleOpenLankaArch = useCallback(
    () => handleOpenArchitecture("lanka-microjob"),
    [handleOpenArchitecture]
  );

  const handleOpenResume = useCallback(() => {
    setHasOpenedResume(true);
    setIsResumeOpen(true);
  }, []);

  const handleCloseResume = useCallback(() => setIsResumeOpen(false), []);

  const handleOpenAi = useCallback(() => {
    setIsPaletteOpen(false);
    setHasOpenedAi(true);
    setIsAiOpen(true);
  }, []);

  const handleCloseAi = useCallback(() => setIsAiOpen(false), []);

  const handleOpenPalette = useCallback(() => {
    setIsAiOpen(false);
    setHasOpenedPalette(true);
    setIsPaletteOpen(true);
  }, []);

  const handleClosePalette = useCallback(() => setIsPaletteOpen(false), []);

  const handleSelectProjectFilter = useCallback(
    (filterId) => {
      setProjectFilter(filterId);
      if (caseStudySlug) navigateToSection("projects");
    },
    [caseStudySlug, navigateToSection]
  );

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <CustomCursor />
      <ScrollProgress />
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenResume={handleOpenResume}
        onNavigateSection={caseStudySlug ? navigateToSection : undefined}
        isCaseStudy={Boolean(caseStudySlug)}
      />
      <main id="main-content">
        {caseStudySlug ? (
          <Suspense
            fallback={
              <div className="section-inner" style={{ paddingTop: "6rem", textAlign: "center" }}>
                Loading project details…
              </div>
            }
          >
            <ProjectCaseStudy
              slug={caseStudySlug}
              onBackToProjects={handleBackToProjects}
              onNavigateCaseStudy={navigateToCaseStudy}
              onOpenArchitecture={handleOpenArchitecture}
            />
          </Suspense>
        ) : (
          <>
            <Hero onOpenResume={handleOpenResume} />
            <About />
            <Education />
            <Projects
              activeFilter={projectFilter}
              onFilterChange={setProjectFilter}
              isArchModalOpen={false}
              onArchModalChange={setIsArchModalOpen}
              archProjectId={archProjectId}
              onArchProjectChange={setArchProjectId}
              onNavigateCaseStudy={navigateToCaseStudy}
            />
            <Skills />
            <Experience />
            <Certifications />
            <Contact onOpenResume={handleOpenResume} />
          </>
        )}
      </main>
      <Footer />

      <FloatingLaunchers
        isAiOpen={isAiOpen}
        isPaletteOpen={isPaletteOpen}
        onOpenAi={handleOpenAi}
        onOpenPalette={handleOpenPalette}
      />

      {hasOpenedArch && (
        <Suspense fallback={null}>
          <ArchitectureModal
            isOpen={isArchModalOpen}
            onClose={handleCloseArchitecture}
            projectId={archProjectId}
          />
        </Suspense>
      )}

      {hasOpenedResume && (
        <Suspense fallback={null}>
          <ResumeModal isOpen={isResumeOpen} onClose={handleCloseResume} />
        </Suspense>
      )}

      {hasOpenedAi && (
        <Suspense fallback={null}>
          <PortfolioAI
            hideLauncher
            isOpen={isAiOpen}
            onOpen={handleOpenAi}
            onClose={handleCloseAi}
            onOpenResume={handleOpenResume}
            onSelectProjectFilter={handleSelectProjectFilter}
            onOpenLankaArch={handleOpenLankaArch}
          />
        </Suspense>
      )}

      {hasOpenedPalette && (
        <Suspense fallback={null}>
          <CommandPalette
            hideLauncher
            isOpen={isPaletteOpen}
            onOpen={handleOpenPalette}
            onClose={handleClosePalette}
            theme={theme}
            toggleTheme={toggleTheme}
            onOpenResume={handleOpenResume}
            onOpenAi={handleOpenAi}
            onSelectProjectFilter={handleSelectProjectFilter}
            onOpenLankaArch={handleOpenLankaArch}
          />
        </Suspense>
      )}
    </>
  );
}
