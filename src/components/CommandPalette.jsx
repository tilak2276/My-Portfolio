import React, { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowForwardRounded,
  ContrastRounded,
  DescriptionRounded,
  GitHub,
  LinkedIn,
  SearchRounded,
} from "@mui/icons-material";
import { Bio, projects } from "../data/constants";
import { EASE_OUT } from "../utils/motion";

const Backdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(12, 12, 11, 0.72);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 12vh 16px 24px;
`;

const Panel = styled(motion.div)`
  width: 100%;
  max-width: 560px;
  border-radius: 16px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  background: ${({ theme }) => theme.card};
  box-shadow: ${({ theme }) => theme.shadow};
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const SearchRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text_muted};
`;

const SearchInput = styled.input`
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  font-family: var(--font-body);
  font-size: 15px;
  color: ${({ theme }) => theme.text_primary};

  &::placeholder {
    color: ${({ theme }) => theme.text_muted};
  }
`;

const Keycap = styled.kbd`
  font-family: var(--font-mono);
  font-size: 11px;
  padding: 3px 6px;
  border-radius: 6px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_muted};
  flex-shrink: 0;
`;

const List = styled.div`
  max-height: 360px;
  overflow-y: auto;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const GroupLabel = styled.div`
  font-family: var(--font-mono);
  font-size: 11px;
  color: ${({ theme }) => theme.text_muted};
  padding: 8px 10px 4px;
`;

const Item = styled.button`
  width: 100%;
  min-height: 40px;
  padding: 8px 12px;
  border-radius: 8px;
  border: none;
  background: ${({ theme, $active }) =>
    $active ? theme.card_light : "transparent"};
  color: ${({ theme, $active }) =>
    $active ? theme.text_primary : theme.text_secondary};
  font-family: var(--font-body);
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  transition: background-color 120ms var(--ease-out),
    color 120ms var(--ease-out);

  > span {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  > span > svg {
    color: ${({ theme, $active }) =>
      $active ? theme.primary : theme.text_muted};
    flex-shrink: 0;
  }

  em {
    font-style: normal;
    font-family: var(--font-mono);
    font-size: 11px;
    color: ${({ theme }) => theme.text_muted};
    flex-shrink: 0;
  }
`;

const Empty = styled.div`
  padding: 28px 16px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
`;

const FooterHint = styled.div`
  padding: 8px 16px;
  border-top: 1px solid ${({ theme }) => theme.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: ${({ theme }) => theme.text_muted};
`;

const CommandPalette = ({ open, onClose, isDark, onToggleTheme }) => {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const lastFocusedRef = useRef(null);

  const actions = useMemo(() => {
    const sections = [
      { id: "sec-about", group: "Navigate", label: "About", meta: "00", href: "#About", Icon: ArrowForwardRounded },
      { id: "sec-skills", group: "Navigate", label: "Skills", meta: "01", href: "#Skills", Icon: ArrowForwardRounded },
      { id: "sec-exp", group: "Navigate", label: "Experience", meta: "02", href: "#Experience", Icon: ArrowForwardRounded },
      { id: "sec-projects", group: "Navigate", label: "Projects", meta: "03", href: "#Projects", Icon: ArrowForwardRounded },
      { id: "sec-edu", group: "Navigate", label: "Education", meta: "04", href: "#Education", Icon: ArrowForwardRounded },
      { id: "sec-lab", group: "Navigate", label: "Playground", meta: "05", href: "#Playground", Icon: ArrowForwardRounded },
      { id: "sec-contact", group: "Navigate", label: "Contact", meta: "06", href: "#Contact", Icon: ArrowForwardRounded },
    ];

    const quick = [
      {
        id: "act-theme",
        group: "Actions",
        label: isDark ? "Switch to light theme" : "Switch to dark theme",
        meta: "Theme",
        Icon: ContrastRounded,
        run: onToggleTheme,
      },
      {
        id: "act-resume",
        group: "Actions",
        label: "Open resume",
        meta: "PDF",
        Icon: DescriptionRounded,
        external: Bio.resume,
      },
      {
        id: "act-github",
        group: "Actions",
        label: "Open GitHub profile",
        meta: "External",
        Icon: GitHub,
        external: Bio.github,
      },
      {
        id: "act-linkedin",
        group: "Actions",
        label: "Open LinkedIn profile",
        meta: "External",
        Icon: LinkedIn,
        external: Bio.linkedin,
      },
    ];

    const projectItems = projects.map((p) => ({
      id: `proj-${p.id}`,
      group: "Projects",
      label: p.title,
      meta: p.webapp ? "Live" : p.github ? "Repo" : "Section",
      Icon: ArrowForwardRounded,
      external: p.webapp || p.github || null,
      href: p.webapp || p.github ? null : "#Projects",
    }));

    return [...sections, ...quick, ...projectItems];
  }, [isDark, onToggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      lastFocusedRef.current = document.activeElement;
      setQuery("");
      setActiveIndex(0);
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => inputRef.current?.focus());

      const onWindowKeyDown = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      };
      window.addEventListener("keydown", onWindowKeyDown);

      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener("keydown", onWindowKeyDown);
        if (lastFocusedRef.current && lastFocusedRef.current.focus) {
          lastFocusedRef.current.focus();
          lastFocusedRef.current = null;
        }
      };
    }
    return undefined;
  }, [open, onClose]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const execute = (item) => {
    if (!item) return;
    onClose();
    if (item.run) {
      item.run();
      return;
    }
    if (item.external) {
      window.open(item.external, "_blank", "noopener,noreferrer");
      return;
    }
    if (item.href) {
      const target = document.querySelector(item.href);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Tab" && panelRef.current) {
      const focusable = panelRef.current.querySelectorAll(
        'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev + 1) % filtered.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      execute(filtered[activeIndex]);
    }
  };

  let lastGroup = null;

  return (
    <AnimatePresence>
      {open && (
        <Backdrop
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: EASE_OUT }}
          onClick={onClose}
        >
          <Panel
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Quick navigation command palette"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            <SearchRow>
              <SearchRounded style={{ fontSize: 18 }} aria-hidden="true" />
              <SearchInput
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to section, project, or action"
                aria-label="Search commands"
              />
              <Keycap>Esc</Keycap>
            </SearchRow>

            <List role="listbox">
              {filtered.length === 0 ? (
                <Empty>No matching commands</Empty>
              ) : (
                filtered.map((item, idx) => {
                  const IconComp = item.Icon;
                  const showHeader = item.group !== lastGroup;
                  lastGroup = item.group;
                  return (
                    <React.Fragment key={item.id}>
                      {showHeader && <GroupLabel>{item.group}</GroupLabel>}
                      <Item
                        type="button"
                        role="option"
                        aria-selected={idx === activeIndex}
                        $active={idx === activeIndex}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => execute(item)}
                      >
                        <span>
                          <IconComp style={{ fontSize: 16 }} aria-hidden="true" />
                          <span>{item.label}</span>
                        </span>
                        <em>{item.meta}</em>
                      </Item>
                    </React.Fragment>
                  );
                })
              )}
            </List>

            <FooterHint>
              <span>↑↓ navigate · Enter select</span>
              <span>Ctrl + K</span>
            </FooterHint>
          </Panel>
        </Backdrop>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
