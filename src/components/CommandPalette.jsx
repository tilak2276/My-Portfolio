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
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../utils/motion";
import { acquireBodyScrollLock } from "../utils/scrollLock";

const isMacPlatform = () => {
  if (typeof navigator === "undefined") return false;
  const platform =
    navigator.userAgentData?.platform || navigator.platform || "";
  return /mac|iphone|ipad|ipod/i.test(platform);
};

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
  transition: box-shadow 140ms var(--ease-out);

  &:focus-within {
    box-shadow: inset 0 -2px 0 ${({ theme }) => theme.primary};
  }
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
  font-size: 12px;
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
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
  padding: 8px 10px 4px;
`;

const Item = styled.button`
  width: 100%;
  min-height: 44px;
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
    font-size: 12px;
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
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
`;

const CommandPalette = ({
  open,
  onClose,
  isDark,
  onToggleTheme,
  onSelectProject,
}) => {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const itemRefs = useRef([]);
  const lastFocusedRef = useRef(null);
  const skipRestoreFocusRef = useRef(false);
  const shortcutLabel = isMacPlatform() ? "⌘ + K" : "Ctrl + K";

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
      meta: p.webapp ? "Live" : p.github ? "Repo" : "Details",
      Icon: ArrowForwardRounded,
      external: p.webapp || p.github || null,
      project: p.webapp || p.github ? null : p,
      href: !p.webapp && !p.github && !onSelectProject ? "#Projects" : null,
    }));

    return [...sections, ...quick, ...projectItems];
  }, [isDark, onToggleTheme, onSelectProject]);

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

  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((item, flatIndex) => {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group).push({ item, flatIndex });
    });
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    if (open) {
      skipRestoreFocusRef.current = false;
      lastFocusedRef.current = document.activeElement;
      setQuery("");
      setActiveIndex(0);
      const releaseScroll = acquireBodyScrollLock();
      requestAnimationFrame(() => inputRef.current?.focus());

      const onWindowKeyDown = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      };
      window.addEventListener("keydown", onWindowKeyDown);

      return () => {
        releaseScroll();
        window.removeEventListener("keydown", onWindowKeyDown);
        if (
          !skipRestoreFocusRef.current &&
          lastFocusedRef.current &&
          lastFocusedRef.current.focus
        ) {
          lastFocusedRef.current.focus({ preventScroll: true });
        }
        lastFocusedRef.current = null;
      };
    }
    return undefined;
  }, [open, onClose]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const activeEl = itemRefs.current[activeIndex];
    if (activeEl && typeof activeEl.scrollIntoView === "function") {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [open, activeIndex, filtered]);

  const execute = (item) => {
    if (!item) return;
    if (item.href || item.project) {
      skipRestoreFocusRef.current = true;
    }
    onClose();
    if (item.run) {
      item.run();
      return;
    }
    if (item.project && onSelectProject) {
      requestAnimationFrame(() => onSelectProject(item.project));
      return;
    }
    if (item.external) {
      window.open(item.external, "_blank", "noopener,noreferrer");
      return;
    }
    if (item.href) {
      const href = item.href;
      requestAnimationFrame(() => {
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
          });
        }
      });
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

  const activeOptionId = filtered[activeIndex]
    ? `cmd-opt-${filtered[activeIndex].id}`
    : undefined;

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
                role="combobox"
                aria-expanded="true"
                aria-controls="command-palette-listbox"
                aria-activedescendant={activeOptionId}
                aria-autocomplete="list"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to section, project, or action"
                aria-label="Search commands"
              />
              <Keycap>Esc</Keycap>
            </SearchRow>

            <List id="command-palette-listbox" role="listbox">
              {grouped.length === 0 ? (
                <Empty>No matching commands</Empty>
              ) : (
                grouped.map(([groupName, entries]) => {
                  const groupId = `cmd-group-${groupName.toLowerCase()}`;
                  return (
                    <div key={groupName} role="group" aria-labelledby={groupId}>
                      <GroupLabel id={groupId}>{groupName}</GroupLabel>
                      {entries.map(({ item, flatIndex }) => {
                        const IconComp = item.Icon;
                        return (
                          <Item
                            key={item.id}
                            id={`cmd-opt-${item.id}`}
                            ref={(el) => {
                              itemRefs.current[flatIndex] = el;
                            }}
                            type="button"
                            role="option"
                            aria-selected={flatIndex === activeIndex}
                            $active={flatIndex === activeIndex}
                            onMouseEnter={() => setActiveIndex(flatIndex)}
                            onClick={() => execute(item)}
                          >
                            <span>
                              <IconComp
                                style={{ fontSize: 16 }}
                                aria-hidden="true"
                              />
                              <span>{item.label}</span>
                            </span>
                            <em>{item.meta}</em>
                          </Item>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </List>

            <FooterHint>
              <span>↑↓ navigate · Enter select</span>
              <span>{shortcutLabel}</span>
            </FooterHint>
          </Panel>
        </Backdrop>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
