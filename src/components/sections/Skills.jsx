import React, { useState } from "react";
import styled from "styled-components";
import { motion } from "framer-motion";
import { skills } from "../../data/constants";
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

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
  }
`;

const SkillCard = styled(motion.div)`
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  padding: 26px 24px;
  transition: border-color 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
    transform: translateY(-2px);
  }

  &:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }

  @media (max-width: 820px) {
    &:last-child:nth-child(odd) {
      grid-column: auto;
    }
  }

  @media (max-width: 480px) {
    padding: 20px 16px;
  }
`;

const CardHeader = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 12px;
  padding-bottom: 14px;
  margin-bottom: 18px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const CardTitle = styled.h3`
  font-family: var(--font-display);
  font-size: 23px;
  font-weight: 500;
  color: ${({ theme }) => theme.text_primary};

  @media (max-width: 480px) {
    font-size: 20px;
  }
`;

const CardCount = styled.span`
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: ${({ theme }) => theme.text_muted};
`;

const PillList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;

  @media (max-width: 480px) {
    gap: 8px;
  }
`;

const Pill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 13px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.card_light};
  font-size: 13.5px;
  color: ${({ theme }) => theme.text_primary};
  transition: border-color 0.2s ease;

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
  }

  @media (max-width: 480px) {
    padding: 7px 10px;
    font-size: 12.5px;
    gap: 6px;
  }
`;

const IconImg = styled.img`
  width: 18px;
  height: 18px;
  object-fit: contain;
  flex-shrink: 0;
  border-radius: 3px;
`;

const SkillBadge = ({ item }) => {
  const [failed, setFailed] = useState(false);
  return (
    <Pill>
      {item.image && !failed && (
        <IconImg
          src={item.image}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
      <span>{item.name}</span>
    </Pill>
  );
};

const Skills = () => {
  return (
    <Section id="Skills">
      <Inner>
        <SectionHeader
          label="Technical Stack"
          title="Skills & Tools"
          subtitle="Technologies, frameworks, and platforms I use to build full-stack web apps, mobile apps, and cloud-ready systems."
        />

        <Grid>
          {skills.map((group, idx) => (
            <SkillCard
              key={`skill-${idx}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
            >
              <CardHeader>
                <CardTitle>{group.title}</CardTitle>
                <CardCount>{group.skills.length} items</CardCount>
              </CardHeader>
              <PillList>
                {group.skills.map((item, itemIdx) => (
                  <SkillBadge
                    key={`skill-item-${idx}-${itemIdx}`}
                    item={item}
                  />
                ))}
              </PillList>
            </SkillCard>
          ))}
        </Grid>
      </Inner>
    </Section>
  );
};

export default Skills;
