import React, { useEffect, useState } from "react";
import styled from "styled-components";

const SECTIONS = [
  { id: "Skills", num: "01", label: "Skills" },
  { id: "Experience", num: "02", label: "Experience" },
  { id: "Projects", num: "03", label: "Projects" },
  { id: "Education", num: "04", label: "Education" },
  { id: "Playground", num: "05", label: "Playground" },
  { id: "Contact", num: "06", label: "Contact" },
];

const Rail = styled.aside`
  position: fixed;
  right: 24px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 40;
  width: 160px;
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  padding: 12px;

  @media (max-width: 1540px) {
    display: none;
  }
`;

const RailHeader = styled.div`
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 16px;
  color: ${({ theme }) => theme.text_muted};
  padding: 4px 8px 8px;
  margin-bottom: 4px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const List = styled.ul`
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ItemLink = styled.a`
  font-family: var(--font-body);
  font-size: 13px;
  height: 32px;
  padding: 0 8px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: ${({ theme, $active }) =>
    $active ? theme.text_primary : theme.text_secondary};
  background: ${({ theme, $active }) =>
    $active ? theme.card_light : "transparent"};
  font-weight: ${({ $active }) => ($active ? 500 : 400)};
  transition: color 160ms var(--ease-out),
    background-color 160ms var(--ease-out);
  white-space: nowrap;

  &:hover {
    color: ${({ theme }) => theme.text_primary};
    background: ${({ theme }) => theme.card_light};
  }
`;

const Num = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $active }) =>
    $active ? theme.primary : theme.text_muted};
  width: 20px;
  flex-shrink: 0;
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
                <Num $active={isActive}>{section.num}</Num>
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
