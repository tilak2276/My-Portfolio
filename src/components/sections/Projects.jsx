import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import { CloseRounded } from "@mui/icons-material";
import { projects } from "../../data/constants";
import ProjectCard from "../cards/ProjectCard";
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

const FilterBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 32px;

  @media (max-width: 480px) {
    margin-bottom: 22px;
  }
`;

const FilterButton = styled.button`
  font-family: var(--font-mono);
  font-size: 12px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.primary : theme.border)};
  background: ${({ theme, $active }) =>
    $active ? theme.primarySoft : theme.card};
  color: ${({ theme, $active }) =>
    $active ? theme.primary : theme.text_secondary};
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease,
    background-color 0.2s ease;

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    color: ${({ theme }) => theme.text_primary};
  }

  @media (max-width: 480px) {
    font-size: 11.5px;
    padding: 7px 12px;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 660px) {
    grid-template-columns: 1fr;
  }
`;

const Backdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  background: rgba(10, 10, 9, 0.72);
  backdrop-filter: blur(6px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;

  @media (max-width: 480px) {
    padding: 12px;
  }
`;

const ModalCard = styled(motion.div)`
  width: 100%;
  max-width: 680px;
  max-height: 88dvh;
  overflow-y: auto;
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border_strong};
  border-radius: 20px;
  box-shadow: ${({ theme }) => theme.shadow};

  @media (max-width: 480px) {
    max-height: 92dvh;
    border-radius: 16px;
  }
`;

const ModalImageWrap = styled.div`
  position: relative;
  width: 100%;
  height: 260px;
  background: ${({ theme }) => theme.card_light};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  overflow: hidden;

  @media (max-width: 600px) {
    height: 200px;
  }
`;

const ModalImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;

const CloseBtn = styled.button`
  position: absolute;
  top: 14px;
  right: 14px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(20, 20, 19, 0.78);
  color: #f4f1ea;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &:hover {
    background: rgba(20, 20, 19, 0.95);
  }
`;

const ModalBody = styled.div`
  padding: 26px 28px 30px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  @media (max-width: 480px) {
    padding: 20px 18px 24px;
    gap: 14px;
  }
`;

const ModalMeta = styled.div`
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.primary};
`;

const ModalTitle = styled.h3`
  font-family: var(--font-display);
  font-size: clamp(24px, 5.5vw, 32px);
  font-weight: 500;
  color: ${({ theme }) => theme.text_primary};
  line-height: 1.15;
`;

const ModalDesc = styled.p`
  font-size: 15px;
  line-height: 1.72;
  color: ${({ theme }) => theme.text_secondary};
  white-space: pre-line;
  overflow-wrap: break-word;

  @media (max-width: 480px) {
    font-size: 14px;
    line-height: 1.65;
  }
`;

const ModalSectionLabel = styled.div`
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.text_muted};
  margin-bottom: 8px;
`;

const TagList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Tag = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  padding: 5px 11px;
  border-radius: 8px;
  color: ${({ theme }) => theme.primary};
  background: ${({ theme }) => theme.primarySoft};
  border: 1px solid ${({ theme }) => theme.primaryBorder};
`;

const ModalActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 6px;
`;

const ModalLink = styled.a`
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  padding: 9px 16px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid
    ${({ theme, $primary }) =>
      $primary ? theme.primary : theme.border_strong};
  background: ${({ theme, $primary }) =>
    $primary ? theme.primary : theme.card_light};
  color: ${({ theme, $primary }) =>
    $primary ? theme.button_text : theme.text_primary};
  transition: opacity 0.15s ease, border-color 0.15s ease;

  &:hover {
    opacity: 0.9;
    border-color: ${({ theme }) => theme.primary};
  }

  @media (max-width: 420px) {
    flex: 1 1 100%;
  }
`;

const ModalFallback = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-size: 30px;
  color: ${({ theme }) => theme.text_primary};
  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.primarySoft},
    ${({ theme }) => theme.card_light}
  );
`;

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "web app", label: "Web Apps" },
  { key: "android app", label: "Android Apps" },
  { key: "machine learning", label: "Machine Learning" },
];

const ProjectModal = ({ project, onClose }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [project]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <Backdrop
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <ModalCard
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
      >
        <ModalImageWrap>
          {!project.image || imgError ? (
            <ModalFallback>{project.title}</ModalFallback>
          ) : (
            <ModalImg
              src={project.image}
              alt={project.title}
              onError={() => setImgError(true)}
            />
          )}
          <CloseBtn type="button" onClick={onClose} aria-label="Close modal">
            <CloseRounded style={{ fontSize: 18 }} />
          </CloseBtn>
        </ModalImageWrap>

        <ModalBody>
          <ModalMeta>
            {project.category} · {project.date}
          </ModalMeta>
          <ModalTitle>{project.title}</ModalTitle>
          <ModalDesc>{project.description}</ModalDesc>

          {project.tags?.length > 0 && (
            <div>
              <ModalSectionLabel>Architecture & Stack</ModalSectionLabel>
              <TagList>
                {project.tags.map((tag, idx) => (
                  <Tag key={`modal-tag-${idx}`}>{tag}</Tag>
                ))}
              </TagList>
            </div>
          )}

          {(project.github || project.webapp) && (
            <ModalActions>
              {project.github && (
                <ModalLink
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Source ↗
                </ModalLink>
              )}
              {project.webapp && (
                <ModalLink
                  href={project.webapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  $primary
                >
                  Open Live Demo ↗
                </ModalLink>
              )}
            </ModalActions>
          )}
        </ModalBody>
      </ModalCard>
    </Backdrop>
  );
};

const Projects = () => {
  const [toggle, setToggle] = useState("all");
  const [selected, setSelected] = useState(null);

  const filtered = projects.filter(
    (item) => toggle === "all" || item.category === toggle
  );

  return (
    <Section id="Projects">
      <Inner>
        <SectionHeader
          label="Selected Works"
          title="Projects"
          subtitle="Full-stack web platforms, Android applications, and machine learning projects. Click any card to inspect the full overview and tech stack."
        />

        <FilterBar role="tablist" aria-label="Filter projects by category">
          {CATEGORIES.map((cat) => {
            const count =
              cat.key === "all"
                ? projects.length
                : projects.filter((p) => p.category === cat.key).length;
            return (
              <FilterButton
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={toggle === cat.key}
                $active={toggle === cat.key}
                onClick={() => setToggle(cat.key)}
              >
                {cat.label} ({count})
              </FilterButton>
            );
          })}
        </FilterBar>

        <Grid>
          {filtered.map((project) => (
            <ProjectCard
              key={`project-${project.id}`}
              project={project}
              onSelect={setSelected}
            />
          ))}
        </Grid>
      </Inner>

      <AnimatePresence>
        {selected && (
          <ProjectModal project={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </Section>
  );
};

export default Projects;
