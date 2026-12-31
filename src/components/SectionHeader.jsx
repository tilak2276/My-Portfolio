import React from "react";
import styled from "styled-components";
import { motion } from "framer-motion";
import { EASE_OUT } from "../utils/motion";
import ScrambleText from "./ScrambleText";

const HeaderWrap = styled(motion.div)`
  width: 100%;
  margin-bottom: 40px;
  display: flex;
  flex-direction: column;
  gap: 12px;

  @media (max-width: 600px) {
    margin-bottom: 28px;
    gap: 8px;
  }
`;

const MetaRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.text_muted};
`;

const IndexNum = styled.span`
  color: ${({ theme }) => theme.primary};
`;

const Rule = styled(motion.span)`
  flex: 1;
  max-width: 64px;
  height: 1px;
  transform-origin: 0% 50%;
  background: ${({ theme }) => theme.border_strong};
`;

const Heading = styled.h2`
  font-family: var(--font-display);
  font-weight: 400;
  font-size: clamp(32px, 4.4vw, 48px);
  letter-spacing: -0.025em;
  line-height: 1.08;
  color: ${({ theme }) => theme.text_primary};
`;

const Subtitle = styled.p`
  font-size: 15px;
  line-height: 1.6;
  color: ${({ theme }) => theme.text_secondary};
  max-width: 600px;

  @media (max-width: 600px) {
    font-size: 14px;
  }
`;

const SectionHeader = ({ index, label, title, subtitle }) => (
  <HeaderWrap
    initial={{ opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.35 }}
    transition={{ duration: 0.42, ease: EASE_OUT }}
  >
    <MetaRow>
      {index && <IndexNum>{index}</IndexNum>}
      {index && <span aria-hidden="true">/</span>}
      <span style={{ position: "relative" }}>
        <ScrambleText text={label} duration={420} />
      </span>
      <Rule
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT }}
      />
    </MetaRow>
    <Heading>{title}</Heading>
    {subtitle && <Subtitle>{subtitle}</Subtitle>}
  </HeaderWrap>
);

export default SectionHeader;
