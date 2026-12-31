import React, { useCallback, useEffect, useState } from "react";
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

const Body = styled.div`
  background-color: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
  width: 100%;
  min-height: 100vh;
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
      return saved ? saved === "dark" : true;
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

  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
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
          <CommandPalette
            open={paletteOpen}
            onClose={handleClosePalette}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
          />
          <Main id="main-content" tabIndex={-1}>
            <Hero />
            <Skills />
            <Experience />
            <Projects />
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
