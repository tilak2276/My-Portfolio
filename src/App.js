import React, { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { MotionConfig } from "framer-motion";
import styled, { ThemeProvider } from "styled-components";
import { darkTheme, lightTheme } from "./utils/Themes";
import Navbar from "./components/Navbar";
import Hero from "./components/sections/Hero";
import Skills from "./components/sections/Skills";
import Experience from "./components/sections/Experience";
import Education from "./components/sections/Education";
import Projects from "./components/sections/Projects";
import Playground from "./components/sections/Playground";
import Contact from "./components/sections/Contact";
import Footer from "./components/sections/Footer";
import FloatingIndex from "./components/FloatingIndex";
import ScrollProgress from "./components/ScrollProgress";
import ScrollSatellite from "./components/ScrollSatellite";
import Particles from "./components/canvas/Particles";
import CommandPalette from "./components/CommandPalette";
import IntroLoader from "./components/IntroLoader";
import CursorLabel from "./components/CursorLabel";

const Body = styled.div`
  background-color: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: clip;
  position: relative;
  transition: background-color 200ms var(--ease-out),
    color 200ms var(--ease-out);
`;

const Main = styled.main`
  position: relative;
  z-index: 1;
`;

function App() {
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem("portfolio-theme");
      if (saved === "dark" || saved === "light") return saved === "dark";
      if (
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: light)").matches
      ) {
        return false;
      }
      return true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
    document.documentElement.setAttribute(
      "data-theme",
      isDark ? "dark" : "light"
    );
  }, [isDark]);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const handleToggleTheme = useCallback((event) => {
    const applyNext = () => {
      setIsDark((prev) => {
        const next = !prev;
        document.documentElement.setAttribute(
          "data-theme",
          next ? "dark" : "light"
        );
        return next;
      });
    };

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (
      reducedMotion ||
      typeof document === "undefined" ||
      typeof document.startViewTransition !== "function"
    ) {
      applyNext();
      return;
    }

    const rect =
      event && event.currentTarget && event.currentTarget.getBoundingClientRect
        ? event.currentTarget.getBoundingClientRect()
        : null;
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const root = document.documentElement;
    root.style.setProperty("--vt-x", `${x}px`);
    root.style.setProperty("--vt-y", `${y}px`);
    root.style.setProperty("--vt-r", `${maxRadius}px`);
    root.classList.add("theme-wiping");

    const cleanup = () => root.classList.remove("theme-wiping");
    const transition = document.startViewTransition(() => {
      flushSync(applyNext);
    });
    transition.finished.then(cleanup, cleanup);
  }, []);

  const handleOpenPalette = useCallback(() => {
    setPaletteOpen(true);
  }, []);

  const handleClosePalette = useCallback(() => {
    setPaletteOpen(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider theme={isDark ? darkTheme : lightTheme}>
        <IntroLoader />
        <Body>
          <Particles />
          <Navbar
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
            onOpenPalette={handleOpenPalette}
          />
          <ScrollProgress />
          <FloatingIndex />
          <ScrollSatellite />
          <CursorLabel />
          <CommandPalette
            open={paletteOpen}
            onClose={handleClosePalette}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
            onSelectProject={setSelectedProject}
          />
          <Main id="main-content" tabIndex={-1}>
            <Hero />
            <Skills />
            <Experience />
            <Projects
              selectedProject={selectedProject}
              onSelectProject={setSelectedProject}
            />
            <Education />
            <Playground />
            <Contact />
          </Main>
          <Footer />
        </Body>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
