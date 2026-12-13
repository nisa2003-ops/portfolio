import { useState, useEffect, useCallback } from "react";
import "./index.css";
import { useTheme } from "./hooks/useTheme";
import { useSpotlight } from "./hooks/useSpotlight";

import ScrollProgress from "./components/ScrollProgress/ScrollProgress";
import CustomCursor from "./components/CustomCursor/CustomCursor";
import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import About from "./components/About/About";
import Education from "./components/Education/Education";
import Projects from "./components/Projects/Projects";
import ProjectCaseStudy from "./components/Projects/ProjectCaseStudy";
import ArchitectureModal from "./components/Projects/ArchitectureModal";
import Skills from "./components/Skills/Skills";
import Experience from "./components/Experience/Experience";
import Certifications from "./components/Certifications/Certifications";
import Contact from "./components/Contact/Contact";
import Footer from "./components/Footer/Footer";
import ResumeModal from "./components/ResumeModal/ResumeModal";
import CommandPalette from "./components/CommandPalette/CommandPalette";
import PortfolioAI from "./components/PortfolioAI/PortfolioAI";

function extractProjectSlug(pathname) {
  const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
  return match ? match[1] : null;
}

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [projectFilter, setProjectFilter] = useState("all");
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);
  const [archProjectId, setArchProjectId] = useState("lanka-microjob");
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== "undefined" ? window.location.pathname : "/"
  );
  useSpotlight();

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
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const caseStudySlug = extractProjectSlug(currentPath);

  const navigateToCaseStudy = useCallback((route) => {
    if (!route) return;
    window.history.pushState({}, "", route);
    setCurrentPath(route);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const navigateToSection = useCallback(
    (sectionId = "projects") => {
      if (caseStudySlug) {
        window.history.pushState({}, "", "/");
        setCurrentPath("/");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (sectionId === "home") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            } else {
              document
                .getElementById(sectionId)
                ?.scrollIntoView({ behavior: "smooth" });
            }
          });
        });
      } else if (sectionId === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [caseStudySlug]
  );

  const handleOpenArchitecture = useCallback((slug = "lanka-microjob") => {
    setArchProjectId(slug);
    setIsArchModalOpen(true);
  }, []);

  const handleOpenResume = () => setIsResumeOpen(true);
  const handleCloseResume = () => setIsResumeOpen(false);

  return (
    <>
      <CustomCursor />
      <ScrollProgress />
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenResume={handleOpenResume}
        onNavigateSection={caseStudySlug ? navigateToSection : undefined}
      />
      <main>
        {caseStudySlug ? (
          <ProjectCaseStudy
            slug={caseStudySlug}
            onBackToProjects={() => navigateToSection("projects")}
            onNavigateCaseStudy={navigateToCaseStudy}
            onOpenArchitecture={handleOpenArchitecture}
          />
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
      <ArchitectureModal
        isOpen={isArchModalOpen}
        onClose={() => setIsArchModalOpen(false)}
        projectId={archProjectId}
      />
      <ResumeModal isOpen={isResumeOpen} onClose={handleCloseResume} />
      <PortfolioAI
        isOpen={isAiOpen}
        onOpen={() => {
          setIsPaletteOpen(false);
          setIsAiOpen(true);
        }}
        onClose={() => setIsAiOpen(false)}
        onOpenResume={handleOpenResume}
        onSelectProjectFilter={(filterId) => {
          setProjectFilter(filterId);
          if (caseStudySlug) navigateToSection("projects");
        }}
        onOpenLankaArch={() => handleOpenArchitecture("lanka-microjob")}
      />
      <CommandPalette
        isOpen={isPaletteOpen}
        onOpen={() => {
          setIsAiOpen(false);
          setIsPaletteOpen(true);
        }}
        onClose={() => setIsPaletteOpen(false)}
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenResume={handleOpenResume}
        onOpenAi={() => setIsAiOpen(true)}
        onSelectProjectFilter={(filterId) => {
          setProjectFilter(filterId);
          if (caseStudySlug) navigateToSection("projects");
        }}
        onOpenLankaArch={() => handleOpenArchitecture("lanka-microjob")}
      />
    </>
  );
}
