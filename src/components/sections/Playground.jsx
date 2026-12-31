import React, { Suspense, lazy, useState } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import { AccountTreeRounded, PublicRounded } from "@mui/icons-material";
import SectionHeader from "../SectionHeader";
import { useInView } from "../../hooks/useInView";
import { EASE_OUT } from "../../utils/motion";

const OrbitalDrift = lazy(() => import("../games/OrbitalDrift"));
const StackCircuit = lazy(() => import("../games/StackCircuit"));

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

const Card = styled.div`
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;

  @media (max-width: 600px) {
    padding: 20px 16px;
    gap: 20px;
  }
`;

const TabBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-bottom: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const TabBtn = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 36px;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: ${({ $active }) => ($active ? 500 : 400)};
  padding: 0 16px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.primaryBorder : theme.border)};
  background: ${({ theme }) => theme.bg};
  color: ${({ theme, $active }) =>
    $active ? theme.primary : theme.text_secondary};
  cursor: pointer;
  overflow: hidden;
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out),
    transform 120ms var(--ease-out);

  > svg,
  > span {
    position: relative;
    z-index: 1;
  }

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
    color: ${({ theme }) => theme.text_primary};
  }

  &:active {
    transform: scale(0.98);
  }

  @media (pointer: coarse), (max-width: 600px) {
    height: 44px;
  }

  @media (max-width: 480px) {
    flex: 1 1 auto;
    font-size: 12px;
    padding: 0 12px;
  }
`;

const TabPill = styled(motion.div)`
  position: absolute;
  inset: 0;
  border-radius: 7px;
  background: ${({ theme }) => theme.primarySoft};
  z-index: 0;
`;

const LabFallback = styled.div`
  height: clamp(288px, 56vw, 400px);
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.bgLight};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
`;

const Playground = () => {
  const [activeGame, setActiveGame] = useState("orbital");
  const [labRef, shouldLoadLab] = useInView({
    rootMargin: "320px 0px",
    once: true,
  });

  return (
    <Section id="Playground">
      <Inner>
        <SectionHeader
          index="05"
          label="Interactive lab"
          title="Playground"
          subtitle="Two small experiments built inside the portfolio — a 3D orbital catcher and a system-flow puzzle"
        />

        <Card ref={labRef}>
          <TabBar role="tablist" aria-label="Interactive lab experiences">
            <TabBtn
              type="button"
              role="tab"
              aria-selected={activeGame === "orbital"}
              $active={activeGame === "orbital"}
              onClick={() => setActiveGame("orbital")}
            >
              {activeGame === "orbital" && (
                <TabPill
                  layoutId="lab-tab-pill"
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                />
              )}
              <PublicRounded style={{ fontSize: 16 }} />
              <span>Orbital drift</span>
            </TabBtn>

            <TabBtn
              type="button"
              role="tab"
              aria-selected={activeGame === "circuit"}
              $active={activeGame === "circuit"}
              onClick={() => setActiveGame("circuit")}
            >
              {activeGame === "circuit" && (
                <TabPill
                  layoutId="lab-tab-pill"
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                />
              )}
              <AccountTreeRounded style={{ fontSize: 16 }} />
              <span>Stack circuit</span>
            </TabBtn>
          </TabBar>

          {shouldLoadLab ? (
            <Suspense
              fallback={<LabFallback>Loading interactive lab</LabFallback>}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeGame}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                >
                  {activeGame === "orbital" ? <OrbitalDrift /> : <StackCircuit />}
                </motion.div>
              </AnimatePresence>
            </Suspense>
          ) : (
            <LabFallback>Interactive lab loads as you scroll here</LabFallback>
          )}
        </Card>
      </Inner>
    </Section>
  );
};

export default Playground;
