import React, { Suspense, lazy, useState } from "react";
import styled from "styled-components";
import { PauseRounded, PlayArrowRounded } from "@mui/icons-material";
import { education } from "../../data/constants";
import EducationCard from "../cards/EducationCard";
import SectionHeader from "../SectionHeader";
import TimelineRail from "../TimelineRail";
import { useInView } from "../../hooks/useInView";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

const EarthCanvas = lazy(() => import("../canvas/Earth"));

const Section = styled.section`
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 96px 24px 16px;
  display: flex;
  justify-content: center;

  @media (max-width: 768px) {
    padding: 64px 20px 16px;
  }

  @media (max-width: 480px) {
    padding: 56px 16px 12px;
  }
`;

const Inner = styled.div`
  width: 100%;
  max-width: 1200px;
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.38fr) minmax(0, 0.62fr);
  gap: 48px;
  align-items: start;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
    gap: 32px;
  }
`;

const Ledger = styled.div`
  border-top: 1px solid ${({ theme }) => theme.border_strong};
`;

const PlanetColumn = styled.div`
  position: sticky;
  top: 96px;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 12px;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  background: ${({ theme }) => theme.card};
  padding: 20px;

  @media (max-width: 960px) {
    position: static;
  }
`;

const PlanetStage = styled.div`
  width: 100%;
  height: clamp(240px, 42vw, 320px);
  border-radius: 12px;
  overflow: hidden;
  background: ${({ theme }) => theme.card_light};
`;

const StageFallback = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
  text-align: center;
  padding: 16px;
`;

const PlanetFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const PlanetMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

const PlanetCaption = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
`;

const CreditTrigger = styled.button`
  background: none;
  border: none;
  padding: 6px 0;
  min-height: 32px;
  width: fit-content;
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
  transition: color 160ms var(--ease-out);

  &:hover {
    color: ${({ theme }) => theme.primary};
  }

  @media (pointer: coarse), (max-width: 600px) {
    min-height: 44px;
    padding: 10px 0;
  }
`;

const CreditPanel = styled.p`
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.5;
  color: ${({ theme }) => theme.text_muted};
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.bg};

  a {
    color: ${({ theme }) => theme.text_secondary};
    text-decoration: underline;
    text-underline-offset: 2px;

    &:hover {
      color: ${({ theme }) => theme.primary};
    }
  }
`;

const MotionToggle = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_secondary};
  font-family: var(--font-mono);
  font-size: 12px;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
    color: ${({ theme }) => theme.text_primary};
  }

  @media (pointer: coarse), (max-width: 600px) {
    min-height: 44px;
  }
`;

const Education = () => {
  const [stageRef, shouldLoadGlobe] = useInView({
    rootMargin: "320px 0px",
    once: true,
  });
  const [activeRef, globeInView] = useInView({
    rootMargin: "0px",
    once: false,
  });
  const prefersReducedMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const [showCredit, setShowCredit] = useState(false);

  const setColumnRef = (node) => {
    stageRef.current = node;
    activeRef.current = node;
  };

  return (
    <Section id="Education">
      <Inner>
        <SectionHeader
          index="04"
          label="Academics"
          title="Education"
          subtitle="Coursework and foundations in computer science, engineering, and software development"
        />

        <Layout>
          <Ledger>
            <TimelineRail>
              {education.map((item, index) => (
                <EducationCard
                  key={`education-${item.id ?? index}`}
                  education={item}
                  index={index}
                />
              ))}
            </TimelineRail>
          </Ledger>

          <PlanetColumn ref={setColumnRef}>
            <PlanetStage data-cursor="Drag to orbit">
              {shouldLoadGlobe ? (
                <Suspense
                  fallback={<StageFallback>Loading 3D globe</StageFallback>}
                >
                  <EarthCanvas paused={paused || !globeInView} />
                </Suspense>
              ) : (
                <StageFallback>Interactive 3D globe</StageFallback>
              )}
            </PlanetStage>
            <PlanetFooter>
              <PlanetMeta>
                <PlanetCaption>Drag to orbit globe</PlanetCaption>
                <CreditTrigger
                  type="button"
                  aria-expanded={showCredit}
                  onClick={() => setShowCredit((prev) => !prev)}
                >
                  Model credit
                </CreditTrigger>
              </PlanetMeta>
              {!prefersReducedMotion && (
                <MotionToggle
                  type="button"
                  onClick={() => setPaused((prev) => !prev)}
                  aria-pressed={paused}
                >
                  {paused ? (
                    <>
                      <PlayArrowRounded style={{ fontSize: 16 }} />
                      Rotate
                    </>
                  ) : (
                    <>
                      <PauseRounded style={{ fontSize: 16 }} />
                      Pause
                    </>
                  )}
                </MotionToggle>
              )}
            </PlanetFooter>
            {showCredit && (
              <CreditPanel>
                Based on{" "}
                <a
                  href="https://sketchfab.com/3d-models/stylized-planet-789725db86f547fc9163b00f302c3e70"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Stylized planet
                </a>{" "}
                by{" "}
                <a
                  href="https://sketchfab.com/cmzw"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  cmzw
                </a>{" "}
                (
                <a
                  href="http://creativecommons.org/licenses/by/4.0/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  CC-BY-4.0
                </a>
                )
              </CreditPanel>
            )}
          </PlanetColumn>
        </Layout>
      </Inner>
    </Section>
  );
};

export default Education;
