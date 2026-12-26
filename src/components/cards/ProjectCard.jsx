import React, { useState } from "react";
import styled from "styled-components";
import { motion } from "framer-motion";
import { ArrowForwardRounded } from "@mui/icons-material";
import { EASE_OUT } from "../../utils/motion";
import { formatCategory } from "../../utils/format";

const Card = styled(motion.article)`
  position: relative;
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
  cursor: pointer;
  box-shadow: ${({ theme }) =>
    theme.mode === "dark"
      ? "inset 0 1px 0 rgba(255, 255, 255, 0.05)"
      : "0 4px 16px rgba(25, 21, 18, 0.04)"};
  transition: border-color 160ms var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
  }

  &:hover [data-card-arrow] {
    transform: translateX(3px);
  }
`;

const MediaWrap = styled.div`
  position: relative;
  width: 100%;
  height: 212px;
  background: ${({ theme }) => theme.card_light};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  overflow: hidden;

  @media (max-width: 480px) {
    height: 184px;
  }
`;

const CoverImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  display: block;
`;

const CoverFallback = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px;
  text-align: center;
  background: ${({ theme }) => theme.card_light};
`;

const FallbackLabel = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
`;

const FallbackTitle = styled.span`
  font-family: var(--font-display);
  font-size: 24px;
  color: ${({ theme }) => theme.text_primary};
`;

const Body = styled.div`
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;

  @media (max-width: 480px) {
    padding: 16px;
  }
`;

const MetaRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 8px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.text_muted};
`;

const Title = styled.h3`
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 400;
  color: ${({ theme }) => theme.text_primary};
  line-height: 1.2;
  overflow-wrap: break-word;

  @media (max-width: 480px) {
    font-size: 20px;
  }
`;

const Description = styled.p`
  font-size: 14px;
  line-height: 1.6;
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
  gap: 4px 8px;
  padding: 8px 12px;
  border-radius: 8px;
  background: ${({ theme }) => theme.card_light};
  border: 1px solid ${({ theme }) => theme.border};
  margin-top: auto;
`;

const FlowNode = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_primary};
  white-space: nowrap;
`;

const FlowArrow = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
`;

const FooterRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 12px;
  padding-top: 12px;
  border-top: 1px solid ${({ theme }) => theme.border};
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_secondary};
`;

const FooterLinks = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
`;

const CardTrigger = styled.button`
  background: none;
  border: none;
  padding: 0;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 16px;
  }
`;

const ExtLink = styled.a`
  position: relative;
  z-index: 1;
  color: ${({ theme }) => theme.text_secondary};
  text-decoration: none;
  font-family: var(--font-mono);
  font-size: 12px;
  transition: color 160ms var(--ease-out);

  &:hover {
    color: ${({ theme }) => theme.text_primary};
  }
`;

const InspectLink = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: ${({ theme }) => theme.primary};

  svg {
    transition: transform 160ms var(--ease-out);
  }
`;

const ProjectCard = ({ project, onSelect }) => {
  const [imgError, setImgError] = useState(false);
  const flowTags = project.tags?.slice(0, 3) || [];
  const extraCount = Math.max(0, (project.tags?.length || 0) - flowTags.length);

  return (
    <Card
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.28, ease: EASE_OUT }}
    >
      <MediaWrap>
        {!project.image || imgError ? (
          <CoverFallback>
            <FallbackLabel>{formatCategory(project.category)}</FallbackLabel>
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
      </MediaWrap>

      <Body>
        <MetaRow>
          <span>{formatCategory(project.category)}</span>
          <span>{project.date}</span>
        </MetaRow>

        <Title>
          <CardTrigger type="button" onClick={() => onSelect(project)}>
            {project.title}
          </CardTrigger>
        </Title>
        <Description>{project.description}</Description>

        {flowTags.length > 0 && (
          <FlowStrip aria-label="Technology flow">
            {flowTags.map((tag, idx) => (
              <React.Fragment key={`${project.id}-flow-${idx}`}>
                <FlowNode>{tag}</FlowNode>
                {idx < flowTags.length - 1 && (
                  <FlowArrow aria-hidden="true">→</FlowArrow>
                )}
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
                Source
              </ExtLink>
            )}
            {project.webapp && (
              <ExtLink
                href={project.webapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                Live
              </ExtLink>
            )}
            {!project.github && !project.webapp && (
              <span>
                {extraCount > 0 ? `+${extraCount} more` : "Details"}
              </span>
            )}
          </FooterLinks>
          <InspectLink>
            Inspect{" "}
            <ArrowForwardRounded data-card-arrow="true" style={{ fontSize: 16 }} />
          </InspectLink>
        </FooterRow>
      </Body>
    </Card>
  );
};

export default React.memo(ProjectCard);
