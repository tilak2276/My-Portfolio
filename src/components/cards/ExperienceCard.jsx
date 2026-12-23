import React, { useState } from "react";
import styled from "styled-components";
import { motion } from "framer-motion";

const getInitials = (name = "") =>
  name
    .split(/[\s,]+/)
    .filter((word) => word && !["of", "and", "the"].includes(word.toLowerCase()))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "?";

const Item = styled(motion.article)`
  position: relative;
  padding-left: 34px;

  &::before {
    content: "";
    position: absolute;
    left: 6px;
    top: 26px;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: ${({ theme }) => theme.primary};
    box-shadow: 0 0 0 5px ${({ theme }) => theme.primarySoft};
  }

  @media (max-width: 600px) {
    padding-left: 24px;

    &::before {
      left: 3px;
    }
  }
`;

const Card = styled.div`
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  padding: 24px 26px;
  transition: border-color 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
    transform: translateY(-2px);
  }

  @media (max-width: 600px) {
    padding: 18px 16px;
  }
`;

const TopRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px 16px;
  flex-wrap: wrap;
  margin-bottom: 14px;

  @media (max-width: 480px) {
    flex-direction: column;
    gap: 10px;
  }
`;

const Left = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  flex: 1;
  width: 100%;

  @media (max-width: 480px) {
    gap: 12px;
    align-items: flex-start;
  }
`;

const Logo = styled.img`
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.border};
  background: #ffffff;

  @media (max-width: 480px) {
    width: 42px;
    height: 42px;
  }
`;

const LogoFallback = styled.div`
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.primaryBorder};
  background: ${({ theme }) => theme.primarySoft};
  color: ${({ theme }) => theme.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 600;

  @media (max-width: 480px) {
    width: 42px;
    height: 42px;
    font-size: 12.5px;
  }
`;

const Info = styled.div`
  min-width: 0;
  flex: 1;
`;

const Role = styled.h3`
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 500;
  color: ${({ theme }) => theme.text_primary};
  line-height: 1.2;
  overflow-wrap: break-word;

  @media (max-width: 480px) {
    font-size: 19px;
  }
`;

const Company = styled.div`
  font-size: 14.5px;
  color: ${({ theme }) => theme.text_secondary};
  margin-top: 3px;
  overflow-wrap: break-word;

  @media (max-width: 480px) {
    font-size: 13.5px;
  }
`;

const DateBadge = styled.span`
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: ${({ theme }) => theme.text_secondary};
  background: ${({ theme }) => theme.card_light};
  border: 1px solid ${({ theme }) => theme.border};
  padding: 5px 10px;
  border-radius: 8px;
  white-space: nowrap;

  @media (max-width: 360px) {
    white-space: normal;
  }
`;

const Desc = styled.p`
  font-size: 14.5px;
  line-height: 1.7;
  color: ${({ theme }) => theme.text_secondary};
  white-space: pre-line;
  overflow-wrap: break-word;

  @media (max-width: 480px) {
    font-size: 13.5px;
    line-height: 1.65;
  }
`;

const SkillRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
`;

const SkillChip = styled.span`
  font-family: var(--font-mono);
  font-size: 11.5px;
  padding: 4px 10px;
  border-radius: 8px;
  color: ${({ theme }) => theme.primary};
  background: ${({ theme }) => theme.primarySoft};
`;

const ExperienceCard = ({ experience, index = 0 }) => {
  const [imgError, setImgError] = useState(false);
  const initials = getInitials(experience?.company);

  return (
    <Item
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <Card>
        <TopRow>
          <Left>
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
            <Info>
              <Role>{experience?.role}</Role>
              <Company>{experience?.company}</Company>
            </Info>
          </Left>
          <DateBadge>{experience?.date}</DateBadge>
        </TopRow>

        {experience?.desc && <Desc>{experience.desc}</Desc>}

        {experience?.skills?.length > 0 && (
          <SkillRow>
            {experience.skills.map((skill, idx) => (
              <SkillChip key={`exp-skill-${idx}`}>{skill}</SkillChip>
            ))}
          </SkillRow>
        )}
      </Card>
    </Item>
  );
};

export default ExperienceCard;
