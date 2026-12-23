import React from "react";
import styled from "styled-components";
import { education } from "../../data/constants";
import EducationCard from "../cards/EducationCard";
import EarthCanvas from "../canvas/Earth";
import SectionHeader from "../SectionHeader";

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

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.75fr);
  gap: 32px;
  align-items: center;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
    gap: 24px;
  }
`;

const Timeline = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 20px;

  &::before {
    content: "";
    position: absolute;
    left: 11px;
    top: 28px;
    bottom: 28px;
    width: 1px;
    background: ${({ theme }) => theme.border_strong};
  }

  @media (max-width: 600px) {
    gap: 16px;

    &::before {
      left: 8px;
    }
  }
`;

const PlanetCard = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 20px;
  background: ${({ theme }) => theme.card};
  padding: 20px;

  @media (max-width: 480px) {
    padding: 14px;
    border-radius: 16px;
  }
`;

const PlanetStage = styled.div`
  width: 100%;
  height: clamp(240px, 55vw, 360px);
`;

const PlanetCaption = styled.span`
  font-family: var(--font-mono);
  font-size: 11px;
  color: ${({ theme }) => theme.text_muted};
  text-align: center;
`;

const Education = () => {
  return (
    <Section id="Education">
      <Inner>
        <SectionHeader
          label="Academic Background"
          title="Education"
          subtitle="Academic foundation in computer science, engineering fundamentals, and software development."
        />

        <Layout>
          <Timeline>
            {education.map((item, index) => (
              <EducationCard
                key={`education-${item.id ?? index}`}
                education={item}
                index={index}
              />
            ))}
          </Timeline>

          <PlanetCard>
            <PlanetStage>
              <EarthCanvas />
            </PlanetStage>
            <PlanetCaption>
              Interactive 3D Planet · Drag to orbit
            </PlanetCaption>
          </PlanetCard>
        </Layout>
      </Inner>
    </Section>
  );
};

export default Education;
