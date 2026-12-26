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
  display: grid;
  grid-template-columns: minmax(0, 0.28fr) minmax(0, 0.72fr);
  gap: 24px 48px;
  padding: 36px 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  align-items: start;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 28px 0;
  }
`;

const DateColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const DateText = styled.span`
  font-family: var(--font-mono);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.primary};
`;

const CompanyLine = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 4px;
`;

const Logo = styled.img`
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: #ffffff;
`;

const LogoFallback = styled.div`
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  background: ${({ theme }) => theme.card_light};
  color: ${({ theme }) => theme.text_primary};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
`;

const Company = styled.span`
  font-size: 15px;
  color: ${({ theme }) => theme.text_primary};
  font-weight: 500;
`;

const ContentColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Role = styled.h3`
  font-family: var(--font-display);
  font-size: clamp(24px, 3vw, 30px);
  font-weight: 400;
  color: ${({ theme }) => theme.text_primary};
  line-height: 1.15;
`;

const Desc = styled.p`
  font-size: 15px;
  line-height: 1.7;
  color: ${({ theme }) => theme.text_secondary};
  white-space: pre-line;
  overflow-wrap: break-word;
`;

const DescList = styled.ul`
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 15px;
  line-height: 1.65;
  color: ${({ theme }) => theme.text_secondary};

  li {
    overflow-wrap: break-word;
  }
`;

const SkillRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const SkillChip = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 6px;
  color: ${({ theme }) => theme.text_secondary};
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
`;

const ExperienceCard = ({ experience, index = 0 }) => {
  const [imgError, setImgError] = useState(false);
  const initials = getInitials(experience?.company);
  const bulletLines = (experience?.desc || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const isBulletList =
    bulletLines.length > 0 && bulletLines.every((line) => line.startsWith("•"));

  return (
    <Row
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: EASE_OUT }}
    >
      <DateColumn>
        <DateText>{experience?.date}</DateText>
        <CompanyLine>
          {!experience?.img || imgError ? (
            <LogoFallback aria-hidden="true">{initials}</LogoFallback>
          ) : (
            <Logo
              src={experience.img}
              alt={experience.company}
              loading="lazy"
              onError={() => setImgError(true)}
            />
          )}
          <Company>{experience?.company}</Company>
        </CompanyLine>
      </DateColumn>

      <ContentColumn>
        <Role>{experience?.role}</Role>
        {isBulletList ? (
          <DescList>
            {bulletLines.map((line, idx) => (
              <li key={`exp-bullet-${idx}`}>{line.replace(/^•\s*/, "")}</li>
            ))}
          </DescList>
        ) : (
          experience?.desc && <Desc>{experience.desc}</Desc>
        )}
        {experience?.skills?.length > 0 && (
          <SkillRow>
            {experience.skills.map((skill, idx) => (
              <SkillChip key={`exp-skill-${idx}`}>{skill}</SkillChip>
            ))}
          </SkillRow>
        )}
      </ContentColumn>
    </Row>
  );
};

export default React.memo(ExperienceCard);
