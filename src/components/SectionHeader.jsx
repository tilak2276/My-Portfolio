import React from "react";
import styled from "styled-components";

const HeaderWrap = styled.div`
  width: 100%;
  margin-bottom: 40px;
  display: flex;
  flex-direction: column;
  gap: 10px;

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
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.primary};
`;

const Rule = styled.span`
  flex: 1;
  max-width: 80px;
  height: 1px;
  background: ${({ theme }) => theme.border_strong};
`;

const Heading = styled.h2`
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(30px, 4.4vw, 46px);
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: ${({ theme }) => theme.text_primary};
`;

const Subtitle = styled.p`
  font-size: 15.5px;
  line-height: 1.65;
  color: ${({ theme }) => theme.text_secondary};
  max-width: 640px;

  @media (max-width: 600px) {
    font-size: 14.5px;
  }
`;

const SectionHeader = ({ label, title, subtitle }) => (
  <HeaderWrap>
    <MetaRow>
      <span>{label}</span>
      <Rule />
    </MetaRow>
    <Heading>{title}</Heading>
    {subtitle && <Subtitle>{subtitle}</Subtitle>}
  </HeaderWrap>
);

export default SectionHeader;
