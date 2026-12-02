import { useState, useEffect } from "react";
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
import Skills from "./components/Skills/Skills";
import Experience from "./components/Experience/Experience";
import Certifications from "./components/Certifications/Certifications";
import Contact from "./components/Contact/Contact";
import Footer from "./components/Footer/Footer";
import ResumeModal from "./components/ResumeModal/ResumeModal";
import CommandPalette from "./components/CommandPalette/CommandPalette";
import PortfolioAI from "./components/PortfolioAI/PortfolioAI";

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [projectFilter, setProjectFilter] = useState("all");
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);
  useSpotlight();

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
      />
      <main>
        <Hero onOpenResume={handleOpenResume} />
        <About />
        <Education />
        <Projects
          activeFilter={projectFilter}
          onFilterChange={setProjectFilter}
          isArchModalOpen={isArchModalOpen}
          onArchModalChange={setIsArchModalOpen}
        />
        <Skills />
        <Experience />
        <Certifications />
        <Contact onOpenResume={handleOpenResume} />
      </main>
      <Footer />
      <ResumeModal isOpen={isResumeOpen} onClose={handleCloseResume} />
      <PortfolioAI
        isOpen={isAiOpen}
        onOpen={() => {
          setIsPaletteOpen(false);
          setIsAiOpen(true);
        }}
        onClose={() => setIsAiOpen(false)}
        onOpenResume={handleOpenResume}
        onSelectProjectFilter={setProjectFilter}
        onOpenLankaArch={() => setIsArchModalOpen(true)}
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
        onSelectProjectFilter={setProjectFilter}
        onOpenLankaArch={() => setIsArchModalOpen(true)}
      />
    </>
  );
}
