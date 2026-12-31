import React from "react";
import styled from "styled-components";
import { experiences } from "../../data/constants";
import ExperienceCard from "../cards/ExperienceCard";
import SectionHeader from "../SectionHeader";
import TimelineRail from "../TimelineRail";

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

const Ledger = styled.div`
  border-top: 1px solid ${({ theme }) => theme.border_strong};
`;

const Experience = () => {
  return (
    <Section id="Experience">
      <Inner>
        <SectionHeader
          index="02"
          label="Background"
          title="Work experience"
          subtitle="Internships across machine learning, Android development, and software engineering"
        />

        <Ledger>
          <TimelineRail>
            {experiences.map((experience, index) => (
              <ExperienceCard
                key={`experience-${experience.id ?? index}`}
                experience={experience}
                index={index}
              />
            ))}
          </TimelineRail>
        </Ledger>
      </Inner>
    </Section>
  );
};

export default Experience;
