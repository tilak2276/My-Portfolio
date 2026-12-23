import React, { useState } from "react";
import styled from "styled-components";
import { AccountTreeRounded, PublicRounded } from "@mui/icons-material";
import SectionHeader from "../SectionHeader";
import OrbitalDrift from "../games/OrbitalDrift";
import StackCircuit from "../games/StackCircuit";

const Section = styled.section`
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 96px 24px 20px;
  display: flex;
  justify-content: center;

  @media (max-width: 768px) {
    padding: 72px 20px 16px;
  }

  @media (max-width: 480px) {
    padding: 56px 16px 12px;
  }
`;

const Inner = styled.div`
  width: 100%;
  max-width: 1180px;
`;

const Card = styled.div`
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 24px;

  @media (max-width: 600px) {
    padding: 20px 16px;
  }
`;

const TabBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-bottom: 18px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const TabBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: ${({ $active }) => ($active ? 600 : 400)};
  padding: 10px 16px;
  border-radius: 9px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.primary : theme.border)};
  background: ${({ theme, $active }) =>
    $active ? theme.primarySoft : theme.bg};
  color: ${({ theme, $active }) =>
    $active ? theme.primary : theme.text_secondary};
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease,
    background-color 0.18s ease;

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    color: ${({ theme }) => theme.text_primary};
  }

  @media (max-width: 480px) {
    flex: 1 1 auto;
    font-size: 11.5px;
    padding: 9px 12px;
  }
`;

const Playground = () => {
  const [activeGame, setActiveGame] = useState("orbital");

  return (
    <Section id="Playground">
      <Inner>
        <SectionHeader
          label="Interactive Lab"
          title="Playground"
          subtitle="Two custom mini-experiences built directly in the portfolio's 3D orbital and system-architecture dossier theme."
        />

        <Card>
          <TabBar role="tablist" aria-label="Interactive lab experiences">
            <TabBtn
              type="button"
              role="tab"
              aria-selected={activeGame === "orbital"}
              $active={activeGame === "orbital"}
              onClick={() => setActiveGame("orbital")}
            >
              <PublicRounded style={{ fontSize: 16 }} />
              Orbital Drift (3D)
            </TabBtn>

            <TabBtn
              type="button"
              role="tab"
              aria-selected={activeGame === "circuit"}
              $active={activeGame === "circuit"}
              onClick={() => setActiveGame("circuit")}
            >
              <AccountTreeRounded style={{ fontSize: 16 }} />
              Stack Circuit (Puzzle)
            </TabBtn>
          </TabBar>

          {activeGame === "orbital" ? <OrbitalDrift /> : <StackCircuit />}
        </Card>
      </Inner>
    </Section>
  );
};

export default Playground;
