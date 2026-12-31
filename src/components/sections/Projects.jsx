import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowForwardRounded, CloseRounded } from "@mui/icons-material";
import { projects } from "../../data/constants";
import ProjectCard from "../cards/ProjectCard";
import SectionHeader from "../SectionHeader";
import { EASE_OUT } from "../../utils/motion";
import { formatCategory } from "../../utils/format";
import { acquireBodyScrollLock } from "../../utils/scrollLock";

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

const FilterBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 36px;

  @media (max-width: 480px) {
    margin-bottom: 24px;
  }
`;

const FilterButton = styled.button`
  position: relative;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: ${({ $active }) => ($active ? 500 : 400)};
  height: 36px;
  padding: 0 16px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.primaryBorder : theme.border)};
  background: ${({ theme }) => theme.card};
  color: ${({ theme, $active }) =>
    $active ? theme.primary : theme.text_secondary};
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  overflow: hidden;
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out),
    transform 120ms var(--ease-out);

  > span {
    position: relative;
    z-index: 1;
  }

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
    color: ${({ theme }) => theme.text_primary};
  }

  &:active {
    transform: scale(0.98);
  }

  @media (pointer: coarse), (max-width: 600px) {
    height: 44px;
  }
`;

const FilterPill = styled(motion.div)`
  position: absolute;
  inset: 0;
  border-radius: 7px;
  background: ${({ theme }) => theme.primarySoft};
  z-index: 0;
`;

const FilterCount = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  opacity: 0.78;
`;

const FeaturedList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 28px;
  margin-bottom: 40px;
`;

const FeaturedPlate = styled(motion.article)`
  position: relative;
  display: grid;
  grid-template-columns: ${({ $reverse }) =>
    $reverse
      ? "minmax(0, 0.85fr) minmax(0, 1.15fr)"
      : "minmax(0, 1.15fr) minmax(0, 0.85fr)"};
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border_strong};
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: ${({ theme }) =>
    theme.mode === "dark"
      ? "inset 0 1px 0 rgba(255,255,255,0.06), 0 16px 40px rgba(0,0,0,0.34)"
      : theme.shadow};
  transition: border-color 180ms var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
  }

  &:has(:focus-visible) {
    outline: 2px solid ${({ theme }) => theme.primary};
    outline-offset: 2px;
  }

  &:hover img {
    transform: scale(1.025);
  }

  &:hover [data-arrow] {
    transform: translateX(3px);
  }

  @media (max-width: 920px) {
    grid-template-columns: 1fr;
  }
`;

const FeaturedMedia = styled.div`
  order: ${({ $reverse }) => ($reverse ? 2 : 1)};
  background: ${({ theme }) => theme.card_light};
  min-height: 320px;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-right: ${({ theme, $reverse }) =>
    $reverse ? "none" : `1px solid ${theme.border}`};
  border-left: ${({ theme, $reverse }) =>
    $reverse ? `1px solid ${theme.border}` : "none"};

  @media (max-width: 920px) {
    order: 1;
    min-height: 0;
    width: 100%;
    aspect-ratio: 16 / 10;
    border-left: none;
    border-right: none;
    border-bottom: 1px solid ${({ theme }) => theme.border};
  }
`;

const FeaturedImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  display: block;
  transition: transform 420ms var(--ease-out);
`;

const FeaturedBody = styled.div`
  order: ${({ $reverse }) => ($reverse ? 1 : 2)};
  padding: 36px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  justify-content: center;

  @media (max-width: 920px) {
    order: 2;
    padding: 24px 20px;
  }

  @media (max-width: 480px) {
    padding: 18px 16px;
    gap: 14px;
  }
`;

const FeaturedMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.text_muted};
`;

const FeaturedIndex = styled.span`
  color: ${({ theme }) => theme.primary};
`;

const FeaturedTitle = styled.h3`
  font-family: var(--font-display);
  font-size: clamp(28px, 3.2vw, 38px);
  font-weight: 400;
  line-height: 1.08;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.text_primary};
`;

const FeaturedDesc = styled.p`
  font-size: 15px;
  line-height: 1.65;
  color: ${({ theme }) => theme.text_secondary};
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const FeaturedTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const FeaturedTag = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 6px;
  color: ${({ theme }) => theme.text_primary};
  background: ${({ theme }) => theme.card_light};
  border: 1px solid ${({ theme }) => theme.border};
`;

const FeaturedActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding-top: 8px;
`;

const PlateTrigger = styled.button`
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
    border-radius: 20px;
  }
`;

const PlateLink = styled.a`
  position: relative;
  z-index: 1;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  height: 36px;
  padding: 0 16px;
  border-radius: 8px;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  border: 1px solid
    ${({ theme, $primary }) =>
      $primary ? theme.primary : theme.border_strong};
  background: ${({ theme, $primary }) =>
    $primary ? theme.primary : "transparent"};
  color: ${({ theme, $primary }) => {
    if (!$primary) return theme.text_primary;
    return theme.mode === "dark" ? "#141413" : "#FFFFFF";
  }};
  transition: opacity 160ms var(--ease-out), border-color 160ms var(--ease-out);

  &:hover {
    opacity: 0.9;
  }

  @media (pointer: coarse), (max-width: 600px) {
    height: 44px;
  }
`;

const InspectBtn = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.primary};
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;

  svg {
    transition: transform 160ms var(--ease-out);
  }
`;

const SubGridLabel = styled.div`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 660px) {
    grid-template-columns: 1fr;
    gap: 16px;
  }
`;

const Backdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  background: rgba(12, 11, 9, 0.78);
  backdrop-filter: blur(4px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;

  @media (max-width: 480px) {
    padding: 12px;
  }
`;

const ModalCard = styled(motion.div)`
  width: 100%;
  max-width: 720px;
  max-height: 88dvh;
  overflow-y: auto;
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border_strong};
  border-radius: 16px;
  box-shadow: ${({ theme }) => theme.shadow};
`;

const ModalImageWrap = styled.div`
  position: relative;
  width: 100%;
  height: 280px;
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
  object-position: top center;
  display: block;
`;

const CloseBtn = styled.button`
  position: absolute;
  top: 12px;
  right: 12px;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  border: 1px solid rgba(245, 239, 228, 0.24);
  background: rgba(17, 16, 14, 0.85);
  color: #f4f1ea;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &:hover {
    background: rgba(17, 16, 14, 0.98);
  }

  @media (pointer: coarse), (max-width: 600px) {
    width: 44px;
    height: 44px;
  }
`;

const ModalBody = styled.div`
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  @media (max-width: 480px) {
    padding: 20px 16px 24px;
  }
`;

const ModalMeta = styled.div`
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.text_muted};
`;

const ModalTitle = styled.h3`
  font-family: var(--font-display);
  font-size: clamp(24px, 5vw, 32px);
  font-weight: 400;
  color: ${({ theme }) => theme.text_primary};
  line-height: 1.15;
`;

const ModalDesc = styled.p`
  font-size: 14px;
  line-height: 1.65;
  color: ${({ theme }) => theme.text_secondary};
  white-space: pre-line;
  overflow-wrap: break-word;
`;

const ModalSectionLabel = styled.div`
  font-family: var(--font-mono);
  font-size: 12px;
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
  padding: 4px 8px;
  border-radius: 6px;
  color: ${({ theme }) => theme.text_secondary};
  background: ${({ theme }) => theme.card_light};
  border: 1px solid ${({ theme }) => theme.border};
`;

const ModalActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 8px;
`;

const ModalFallback = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-size: 28px;
  color: ${({ theme }) => theme.text_primary};
  background: ${({ theme }) => theme.card_light};
`;

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "web app", label: "Web apps" },
  { key: "machine learning", label: "Machine learning" },
];

const FeaturedMediaImage = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <ModalFallback>{alt}</ModalFallback>;
  }
  return <FeaturedImg src={src} alt={alt} onError={() => setFailed(true)} />;
};

const ProjectModal = ({ project, onClose }) => {
  const [imgError, setImgError] = useState(false);
  const modalRef = useRef(null);

  useEffect(() => {
    setImgError(false);
  }, [project]);

  useEffect(() => {
    const releaseScroll = acquireBodyScrollLock();
    const firstFocusable = modalRef.current?.querySelector(
      'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    firstFocusable?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      releaseScroll();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <Backdrop
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: EASE_OUT }}
      onClick={onClose}
    >
      <ModalCard
        ref={modalRef}
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 8 }}
        transition={{ duration: 0.2, ease: EASE_OUT }}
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
            {formatCategory(project.category)} · {project.date}
          </ModalMeta>
          <ModalTitle>{project.title}</ModalTitle>
          <ModalDesc>{project.description}</ModalDesc>

          {project.tags?.length > 0 && (
            <div>
              <ModalSectionLabel>Architecture and stack</ModalSectionLabel>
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
                <PlateLink
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View source
                </PlateLink>
              )}
              {project.webapp && (
                <PlateLink
                  href={project.webapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  $primary
                >
                  Open live demo
                </PlateLink>
              )}
            </ModalActions>
          )}
        </ModalBody>
      </ModalCard>
    </Backdrop>
  );
};

const EmptyState = styled.div`
  padding: 40px 24px;
  border: 1px dashed ${({ theme }) => theme.border_strong};
  border-radius: 16px;
  background: ${({ theme }) => theme.card};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
  color: ${({ theme }) => theme.text_secondary};
  font-size: 14px;
`;

const Projects = ({ selectedProject, onSelectProject }) => {
  const [toggle, setToggle] = useState("all");
  const [internalSelected, setInternalSelected] = useState(null);
  const lastFocusedRef = useRef(null);

  const isControlled = onSelectProject !== undefined;
  const selected = isControlled ? selectedProject : internalSelected;

  const handleSelect = useCallback(
    (project) => {
      lastFocusedRef.current = document.activeElement;
      if (isControlled) {
        onSelectProject(project);
      } else {
        setInternalSelected(project);
      }
    },
    [isControlled, onSelectProject]
  );

  const handleClose = useCallback(() => {
    if (isControlled) {
      onSelectProject(null);
    } else {
      setInternalSelected(null);
    }
    if (lastFocusedRef.current && lastFocusedRef.current.focus) {
      lastFocusedRef.current.focus({ preventScroll: true });
      lastFocusedRef.current = null;
    }
  }, [isControlled, onSelectProject]);

  const filtered = useMemo(
    () =>
      projects.filter(
        (item) => toggle === "all" || item.category === toggle
      ),
    [toggle]
  );

  const showFeatured = toggle === "all" && filtered.length >= 2;
  const featured = showFeatured ? filtered.slice(0, 2) : [];
  const rest = showFeatured ? filtered.slice(2) : filtered;

  return (
    <Section id="Projects">
      <Inner>
        <SectionHeader
          index="03"
          label="Selected works"
          title="Projects"
          subtitle="Full-stack web platforms and machine learning projects — select any plate to inspect details"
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
                {toggle === cat.key && (
                  <FilterPill
                    layoutId="project-filter-pill"
                    transition={{ duration: 0.24, ease: EASE_OUT }}
                  />
                )}
                <span>{cat.label}</span>
                <FilterCount>{count}</FilterCount>
              </FilterButton>
            );
          })}
        </FilterBar>

        {featured.length > 0 && (
          <FeaturedList>
            {featured.map((project, idx) => (
              <FeaturedPlate
                key={`featured-${project.id}`}
                data-cursor="View case"
                $reverse={idx % 2 === 1}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.42, ease: EASE_OUT }}
              >
                <FeaturedMedia $reverse={idx % 2 === 1}>
                  <FeaturedMediaImage src={project.image} alt={project.title} />
                </FeaturedMedia>
                <FeaturedBody $reverse={idx % 2 === 1}>
                  <FeaturedMeta>
                    <FeaturedIndex>
                      Featured 0{idx + 1} · {formatCategory(project.category)}
                    </FeaturedIndex>
                    <span>{project.date}</span>
                  </FeaturedMeta>
                  <FeaturedTitle>
                    <PlateTrigger
                      type="button"
                      aria-label={`Inspect ${project.title} case study`}
                      onClick={() => handleSelect(project)}
                    >
                      {project.title}
                    </PlateTrigger>
                  </FeaturedTitle>
                  <FeaturedDesc>{project.description}</FeaturedDesc>
                  <FeaturedTags>
                    {(project.tags || []).slice(0, 6).map((tag) => (
                      <FeaturedTag key={tag}>{tag}</FeaturedTag>
                    ))}
                    {(project.tags?.length || 0) > 6 && (
                      <FeaturedTag>+{project.tags.length - 6} more</FeaturedTag>
                    )}
                  </FeaturedTags>
                  <FeaturedActions>
                    {project.webapp && (
                      <PlateLink
                        href={project.webapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="Open live"
                        $primary
                        onClick={(e) => e.stopPropagation()}
                      >
                        Live demo
                      </PlateLink>
                    )}
                    {project.github && (
                      <PlateLink
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="Open source"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Source
                      </PlateLink>
                    )}
                    <InspectBtn>
                      Case study{" "}
                      <ArrowForwardRounded
                        data-arrow="true"
                        style={{ fontSize: 16 }}
                      />
                    </InspectBtn>
                  </FeaturedActions>
                </FeaturedBody>
              </FeaturedPlate>
            ))}
          </FeaturedList>
        )}

        {showFeatured && rest.length > 0 && (
          <SubGridLabel>Archive — {rest.length} more projects</SubGridLabel>
        )}

        {filtered.length === 0 ? (
          <EmptyState>
            <p>No projects match this filter yet.</p>
            <FilterButton type="button" onClick={() => setToggle("all")}>
              Show all projects
            </FilterButton>
          </EmptyState>
        ) : (
          <Grid>
            <AnimatePresence>
              {rest.map((project) => (
                <ProjectCard
                  key={`project-${project.id}`}
                  project={project}
                  onSelect={handleSelect}
                />
              ))}
            </AnimatePresence>
          </Grid>
        )}
      </Inner>

      <AnimatePresence>
        {selected && (
          <ProjectModal project={selected} onClose={handleClose} />
        )}
      </AnimatePresence>
    </Section>
  );
};

export default Projects;
