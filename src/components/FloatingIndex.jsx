import React, { useEffect, useState } from "react";
import styled from "styled-components";

const SECTIONS = [
  { id: "Skills", label: "01. Skills" },
  { id: "Experience", label: "02. Experience" },
  { id: "Projects", label: "03. Projects" },
  { id: "Education", label: "04. Education" },
  { id: "Playground", label: "05. Playground" },
  { id: "Contact", label: "06. Contact" },
];

const Rail = styled.aside`
  position: fixed;
  right: 22px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 40;
  min-width: 152px;
  background: ${({ theme }) => theme.bgNav};
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid ${({ theme }) => theme.border_strong};
  border-radius: 6px;
  padding: 12px 14px;
  box-shadow: ${({ theme }) => theme.shadow};

  @media (max-width: 1540px) {
    display: none;
  }
`;

const RailHeader = styled.div`
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.text_muted};
  padding-bottom: 10px;
  margin-bottom: 8px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const List = styled.ul`
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ItemLink = styled.a`
  font-family: var(--font-mono);
  font-size: 11px;
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: ${({ theme, $active }) =>
    $active ? theme.primary : theme.text_muted};
  font-weight: ${({ $active }) => ($active ? 600 : 400)};
  transition: color 0.18s ease;
  white-space: nowrap;

  &:hover {
    color: ${({ theme, $active }) =>
      $active ? theme.primary : theme.text_primary};
  }
`;

const Dot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${({ theme, $active }) =>
    $active ? theme.primary : theme.text_muted + "66"};
  box-shadow: ${({ theme, $active }) =>
    $active ? `0 0 0 3px ${theme.primarySoft}` : "none"};
  transition: background-color 0.18s ease, box-shadow 0.18s ease;
`;

const FloatingIndex = () => {
  const [activeId, setActiveId] = useState("Skills");

  useEffect(() => {
    const elements = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      Boolean
    );
    if (!elements.length) return;

    const handleScroll = () => {
      const marker = window.scrollY + window.innerHeight * 0.38;
      let current = SECTIONS[0].id;

      for (const el of elements) {
        if (el.offsetTop <= marker) {
          current = el.id;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        current = SECTIONS[SECTIONS.length - 1].id;
      }

      setActiveId(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <Rail aria-label="Section index">
      <RailHeader>Index</RailHeader>
      <List>
        {SECTIONS.map((section) => {
          const isActive = activeId === section.id;
          return (
            <li key={section.id}>
              <ItemLink href={`#${section.id}`} $active={isActive}>
                <Dot $active={isActive} />
                <span>{section.label}</span>
              </ItemLink>
            </li>
          );
        })}
      </List>
    </Rail>
  );
};

export default FloatingIndex;
