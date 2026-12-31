import React, { useState } from "react";
import styled from "styled-components";
import { motion } from "framer-motion";
import { skills } from "../../data/constants";
import SectionHeader from "../SectionHeader";
import { EASE_OUT } from "../../utils/motion";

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

const Row = styled(motion.div)`
  display: grid;
  grid-template-columns: minmax(0, 0.34fr) minmax(0, 0.66fr);
  gap: 24px 48px;
  padding: 32px 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  align-items: start;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 24px 0;
  }
`;

const RowLead = styled.div`
  display: flex;
  align-items: baseline;
  gap: 16px;
`;

const RowNum = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.primary};
`;

const RowTitleWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const RowTitle = styled.h3`
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 400;
  line-height: 1.15;
  color: ${({ theme }) => theme.text_primary};

  @media (max-width: 480px) {
    font-size: 22px;
  }
`;

const RowCount = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.text_muted};
`;

const ItemGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
`;

const SkillItem = styled(motion.div)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.card};
  font-size: 14px;
  color: ${({ theme }) => theme.text_primary};
  will-change: transform;
  transition: border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out),
    box-shadow 180ms var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    background: ${({ theme }) => theme.card_light};
    box-shadow: ${({ theme }) =>
      theme.mode === "dark"
        ? "0 6px 18px rgba(0, 0, 0, 0.28)"
        : "0 6px 16px rgba(25, 21, 18, 0.06)"};
  }

  &:hover img {
    transform: scale(1.14) rotate(-4deg);
  }

  @media (max-width: 480px) {
    height: 36px;
    padding: 0 12px;
    font-size: 13px;
  }
`;

const IconImg = styled.img`
  width: 18px;
  height: 18px;
  object-fit: contain;
  flex-shrink: 0;
  border-radius: 2px;
  transition: transform 200ms var(--ease-out);
  filter: ${({ theme, $invertDark }) =>
    $invertDark && theme.mode === "dark" ? "invert(0.92)" : "none"};
`;

const SkillBadge = ({ item, index }) => {
  const [failed, setFailed] = useState(false);
  return (
    <SkillItem
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={{
        duration: 0.3,
        delay: Math.min(index * 0.03, 0.24),
        ease: EASE_OUT,
      }}
    >
      {item.image && !failed && (
        <IconImg
          src={item.image}
          alt=""
          loading="lazy"
          $invertDark={item.invertDark}
          onError={() => setFailed(true)}
        />
      )}
      <span>{item.name}</span>
    </SkillItem>
  );
};

const Skills = () => {
  return (
    <Section id="Skills">
      <Inner>
        <SectionHeader
          index="01"
          label="Technical stack"
          title="Skills and tools"
          subtitle="Technologies, frameworks, and tools used across my web, API, ML, and Android work"
        />

        <Ledger>
          {skills.map((group, idx) => (
            <Row
              key={`skill-${idx}`}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.38, delay: idx * 0.04, ease: EASE_OUT }}
            >
              <RowLead>
                <RowNum>{String(idx + 1).padStart(2, "0")}</RowNum>
                <RowTitleWrap>
                  <RowTitle>{group.title}</RowTitle>
                  <RowCount>{group.skills.length} tools</RowCount>
                </RowTitleWrap>
              </RowLead>

              <ItemGrid>
                {group.skills.map((item, itemIdx) => (
                  <SkillBadge
                    key={`skill-item-${idx}-${itemIdx}`}
                    item={item}
                    index={itemIdx}
                  />
                ))}
              </ItemGrid>
            </Row>
          ))}
        </Ledger>
      </Inner>
    </Section>
  );
};

export default Skills;
