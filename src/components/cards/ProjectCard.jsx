import React, { useState } from "react";
import styled from "styled-components";
import { motion } from "framer-motion";
import { ArrowForwardRounded } from "@mui/icons-material";

const Card = styled(motion.article)`
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
  cursor: pointer;
  transition: border-color 0.25s ease, transform 0.25s ease,
    box-shadow 0.25s ease;

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    transform: translateY(-4px);
    box-shadow: ${({ theme }) => theme.shadow};
  }
`;

const MediaWrap = styled.div`
  position: relative;
  width: 100%;
  height: 196px;
  background: ${({ theme }) => theme.card_light};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  overflow: hidden;
`;

const CoverImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;

  ${Card}:hover & {
    transform: scale(1.03);
  }
`;

const CoverFallback = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 20px;
  text-align: center;
  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.primarySoft} 0%,
    ${({ theme }) => theme.card_light} 100%
  );
`;

const FallbackLabel = styled.span`
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.primary};
`;

const FallbackTitle = styled.span`
  font-family: var(--font-display);
  font-size: 24px;
  color: ${({ theme }) => theme.text_primary};
`;

const PlateBadge = styled.span`
  position: absolute;
  top: 12px;
  left: 12px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 4px 9px;
  border-radius: 7px;
  background: rgba(20, 20, 19, 0.78);
  color: #f4f1ea;
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.14);
`;

const Body = styled.div`
  padding: 20px 22px 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
`;

const MetaRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: ${({ theme }) => theme.text_muted};
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const Title = styled.h3`
  font-family: var(--font-display);
  font-size: 23px;
  font-weight: 500;
  color: ${({ theme }) => theme.text_primary};
  line-height: 1.2;
`;

const Description = styled.p`
  font-size: 14px;
  line-height: 1.62;
  color: ${({ theme }) => theme.text_secondary};
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const FlowStrip = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 10px;
  background: ${({ theme }) => theme.card_light};
  border: 1px solid ${({ theme }) => theme.border};
  margin-top: auto;
`;

const FlowNode = styled.span`
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: ${({ theme }) => theme.text_primary};
  white-space: nowrap;
`;

const FlowArrow = styled.span`
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: ${({ theme }) => theme.primary};
`;

const FooterRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid ${({ theme }) => theme.border};
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: ${({ theme }) => theme.text_secondary};
`;

const FooterLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ExtLink = styled.a`
  color: ${({ theme }) => theme.text_secondary};
  text-decoration: none;
  font-family: var(--font-mono);
  font-size: 11.5px;
  transition: color 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.primary};
  }
`;

const InspectLink = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: ${({ theme }) => theme.primary};
`;

const ProjectCard = ({ project, plateNumber, onSelect }) => {
  const [imgError, setImgError] = useState(false);
  const flowTags = project.tags?.slice(0, 4) || [];
  const extraCount = Math.max(0, (project.tags?.length || 0) - flowTags.length);

  return (
    <Card
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35 }}
      onClick={() => onSelect(project)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(project);
        }
      }}
    >
      <MediaWrap>
        {!project.image || imgError ? (
          <CoverFallback>
            <FallbackLabel>{project.category}</FallbackLabel>
            <FallbackTitle>{project.title}</FallbackTitle>
          </CoverFallback>
        ) : (
          <CoverImage
            src={project.image}
            alt={project.title}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        )}
        <PlateBadge>Plate {String(plateNumber).padStart(2, "0")}</PlateBadge>
      </MediaWrap>

      <Body>
        <MetaRow>
          <span>{project.category}</span>
          <span>{project.date}</span>
        </MetaRow>

        <Title>{project.title}</Title>
        <Description>{project.description}</Description>

        {flowTags.length > 0 && (
          <FlowStrip aria-label="Technology flow">
            {flowTags.map((tag, idx) => (
              <React.Fragment key={`${project.id}-flow-${idx}`}>
                <FlowNode>{tag}</FlowNode>
                {idx < flowTags.length - 1 && <FlowArrow>→</FlowArrow>}
              </React.Fragment>
            ))}
          </FlowStrip>
        )}

        <FooterRow>
          <FooterLinks>
            {project.github && (
              <ExtLink
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                Source ↗
              </ExtLink>
            )}
            {project.webapp && (
              <ExtLink
                href={project.webapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                Live ↗
              </ExtLink>
            )}
            {!project.github && !project.webapp && (
              <div>
                {extraCount > 0 ? `+${extraCount} more` : "View details"}
              </div>
            )}
          </FooterLinks>
          <InspectLink>
            Inspect <ArrowForwardRounded style={{ fontSize: 14 }} />
          </InspectLink>
        </FooterRow>
      </Body>
    </Card>
  );
};

export default ProjectCard;
