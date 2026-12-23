import React from "react";
import styled from "styled-components";
import { experiences } from "../../data/constants";
import ExperienceCard from "../cards/ExperienceCard";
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

const Experience = () => {
  return (
    <Section id="Experience">
      <Inner>
        <SectionHeader
          label="Professional Background"
          title="Work Experience"
          subtitle="Internships across machine learning, Android development, and software engineering."
        />

        <Timeline>
          {experiences.map((experience, index) => (
            <ExperienceCard
              key={`experience-${experience.id ?? index}`}
              experience={experience}
              index={index}
            />
          ))}
        </Timeline>
      </Inner>
    </Section>
  );
};

export default Experience;
