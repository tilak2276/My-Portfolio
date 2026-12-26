import React, { useState } from "react";
import styled from "styled-components";
import { motion } from "framer-motion";
import { EASE_OUT } from "../../utils/motion";

const getInitials = (name = "") =>
  name
    .split(/[\s,]+/)
    .filter((word) => word && !["of", "and", "the"].includes(word.toLowerCase()))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "?";

const Row = styled(motion.article)`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 28px 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const TopRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 16px;
`;

const Logo = styled.img`
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: #ffffff;
`;

const LogoFallback = styled.div`
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  background: ${({ theme }) => theme.card_light};
  color: ${({ theme }) => theme.text_primary};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 500;
`;

const Info = styled.div`
  min-width: 0;
  flex: 1;
`;

const School = styled.h3`
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 400;
  color: ${({ theme }) => theme.text_primary};
  line-height: 1.25;
  overflow-wrap: break-word;

  @media (max-width: 480px) {
    font-size: 20px;
  }
`;

const Degree = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.text_secondary};
  margin-top: 4px;
`;

const MetaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 20px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  padding-left: 60px;

  @media (max-width: 480px) {
    padding-left: 0;
  }
`;

const MetaDate = styled.span`
  color: ${({ theme }) => theme.text_muted};
`;

const MetaGrade = styled.span`
  color: ${({ theme }) => theme.primary};
`;

const Desc = styled.p`
  font-size: 14px;
  line-height: 1.65;
  color: ${({ theme }) => theme.text_secondary};
  padding-left: 60px;

  @media (max-width: 480px) {
    padding-left: 0;
  }
`;

const EducationCard = ({ education, index = 0 }) => {
  const [imgError, setImgError] = useState(false);
  const initials = getInitials(education?.school);

  return (
    <Row
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: EASE_OUT }}
    >
      <TopRow>
        {!education?.img || imgError ? (
          <LogoFallback aria-hidden="true">{initials}</LogoFallback>
        ) : (
          <Logo
            src={education.img}
            alt={education.school}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        )}
        <Info>
          <School>{education?.school}</School>
          <Degree>{education?.degree}</Degree>
        </Info>
      </TopRow>

      <MetaRow>
        <MetaDate>{education?.date}</MetaDate>
        {education?.grade && <MetaGrade>Grade {education.grade}</MetaGrade>}
      </MetaRow>

      {education?.desc && <Desc>{education.desc}</Desc>}
    </Row>
  );
};

export default React.memo(EducationCard);
