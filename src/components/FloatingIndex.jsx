import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { NAV_SECTIONS, useActiveSection } from "../hooks/useActiveSection";

const SECTIONS = NAV_SECTIONS.filter((s) => s.num);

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

  @media (max-width: 1540px), (max-height: 700px) {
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
  const [visible, setVisible] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(min-width: 1541px) and (min-height: 701px)").matches
      : true
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(min-width: 1541px) and (min-height: 701px)");
    const onChange = (e) => setVisible(e.matches);
    setVisible(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const activeId = useActiveSection({
    sections: SECTIONS,
    offsetRatio: 0.38,
    enabled: visible,
  });

  if (!visible) return null;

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
