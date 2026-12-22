import React, { useEffect, useState } from "react";
import styled, { ThemeProvider } from "styled-components";
import { BrowserRouter } from "react-router-dom";
import { darkTheme, lightTheme } from "./utils/Themes";
import Navbar from "./components/Navbar";
import Hero from "./components/sections/Hero";
import Skills from "./components/sections/Skills";
import Experience from "./components/sections/Experience";
import Education from "./components/sections/Education";
import StarsCanvas from "./components/canvas/Stars";
import Projects from "./components/sections/Projects";
import Playground from "./components/sections/Playground";
import Contact from "./components/sections/Contact";
import Footer from "./components/sections/Footer";
import FloatingIndex from "./components/FloatingIndex";

const Body = styled.div`
  background-color: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
  width: 100%;
  min-height: 100vh;
  overflow-x: hidden;
  position: relative;
  transition: background-color 0.25s ease, color 0.25s ease;
`;

const AmbientGlow = styled.div`
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? `radial-gradient(circle at 18% 12%, rgba(155, 122, 242, 0.1), transparent 36%),
         radial-gradient(circle at 82% 28%, rgba(56, 189, 248, 0.06), transparent 34%)`
      : `radial-gradient(circle at 18% 12%, rgba(99, 56, 204, 0.06), transparent 38%),
         radial-gradient(circle at 84% 25%, rgba(2, 132, 199, 0.04), transparent 34%)`};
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

  return (
    <ThemeProvider theme={isDark ? darkTheme : lightTheme}>
      <BrowserRouter>
        <Body>
          <AmbientGlow />
          <StarsCanvas />
          <Navbar
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
          />
          <FloatingIndex />
          <Main>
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
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
