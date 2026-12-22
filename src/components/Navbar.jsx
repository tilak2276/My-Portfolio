import React, { useState } from "react";
import { Link as LinkR } from "react-router-dom";
import styled, { useTheme } from "styled-components";
import { Bio } from "../data/constants";
import {
  CloseRounded,
  DarkModeRounded,
  LightModeRounded,
  MenuRounded,
} from "@mui/icons-material";

const Nav = styled.header`
  background-color: ${({ theme }) => theme.bgNav};
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid ${({ theme }) => theme.border};
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: sticky;
  top: 0;
  z-index: 50;
  transition: background-color 0.25s ease, border-color 0.25s ease;
`;

const NavbarContainer = styled.div`
  width: 100%;
  max-width: 1180px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

const NavLogo = styled(LinkR)`
  font-family: var(--font-display);
  font-size: 21px;
  font-weight: 500;
  letter-spacing: -0.02em;
  text-decoration: none;
  color: ${({ theme }) => theme.text_primary};
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;

  &:hover span {
    color: ${({ theme }) => theme.primary};
  }
`;

const LogoDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ theme }) => theme.primary};
  display: inline-block;
  flex-shrink: 0;
`;

const NavItems = styled.nav`
  display: flex;
  align-items: center;
  gap: 26px;

  @media screen and (max-width: 900px) {
    display: none;
  }
`;

const NavLink = styled.a`
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: ${({ theme }) => theme.text_secondary};
  text-decoration: none;
  transition: color 0.2s ease;
  white-space: nowrap;

  em {
    font-style: normal;
    color: ${({ theme }) => theme.text_muted};
    margin-right: 4px;
  }

  &:hover {
    color: ${({ theme }) => theme.text_primary};
  }

  &:hover em {
    color: ${({ theme }) => theme.primary};
  }
`;

const RightActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const ThemeToggle = styled.button`
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.card};
  color: ${({ theme }) => theme.text_primary};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease,
    transform 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
    transform: translateY(-1px);
  }
`;

const GithubButton = styled.a`
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 500;
  border: 1px solid ${({ theme }) => theme.border_strong};
  color: ${({ theme }) => theme.text_primary};
  background: ${({ theme }) => theme.card};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  padding: 9px 15px;
  text-decoration: none;
  white-space: nowrap;
  transition: border-color 0.2s ease, color 0.2s ease,
    background-color 0.2s ease;

  &:hover {
    border-color: ${({ theme }) => theme.primary};
    color: ${({ theme }) => theme.primary};
  }

  @media screen and (max-width: 900px) {
    display: none;
  }
`;

const MobileIcon = styled.button`
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.card};
  color: ${({ theme }) => theme.text_primary};
  display: none;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  @media screen and (max-width: 900px) {
    display: flex;
  }
`;

const MobileMenu = styled.div`
  position: fixed;
  top: 72px;
  left: 0;
  right: 0;
  background: ${({ theme }) => theme.bg};
  border-bottom: 1px solid ${({ theme }) => theme.border_strong};
  padding: 20px 24px 28px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: ${({ theme }) => theme.shadow};
  transition: transform 0.28s ease, opacity 0.28s ease;
  transform: ${({ $isOpen }) =>
    $isOpen ? "translateY(0)" : "translateY(-16px)"};
  opacity: ${({ $isOpen }) => ($isOpen ? 1 : 0)};
  pointer-events: ${({ $isOpen }) => ($isOpen ? "auto" : "none")};
  z-index: 49;

  ${NavLink} {
    font-size: 14px;
    padding: 4px 0;
  }

  ${GithubButton} {
    display: inline-flex;
    width: fit-content;
    margin-top: 6px;
  }
`;

const NAV_LINKS = [
  { num: "01.", label: "Skills", href: "#Skills" },
  { num: "02.", label: "Experience", href: "#Experience" },
  { num: "03.", label: "Projects", href: "#Projects" },
  { num: "04.", label: "Education", href: "#Education" },
  { num: "05.", label: "Playground", href: "#Playground" },
  { num: "06.", label: "Contact", href: "#Contact" },
];

const Navbar = ({ isDark, onToggleTheme }) => {
  const [isOpen, setIsOpen] = useState(false);
  const theme = useTheme();

  return (
    <>
      <Nav>
        <NavbarContainer>
          <NavLogo to="/">
            <LogoDot />
            <span>{Bio.name}</span>
          </NavLogo>

          <NavItems aria-label="Primary">
            {NAV_LINKS.map((item) => (
              <NavLink key={item.href} href={item.href}>
                <em>{item.num}</em>
                {item.label}
              </NavLink>
            ))}
          </NavItems>

          <RightActions>
            <ThemeToggle
              type="button"
              onClick={onToggleTheme}
              aria-label={
                isDark ? "Switch to light theme" : "Switch to dark theme"
              }
              title={isDark ? "Light mode" : "Dark mode"}
            >
              {isDark ? (
                <LightModeRounded style={{ fontSize: 18 }} />
              ) : (
                <DarkModeRounded style={{ fontSize: 18 }} />
              )}
            </ThemeToggle>

            <GithubButton
              href={Bio.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub ↗
            </GithubButton>

            <MobileIcon
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              {isOpen ? (
                <CloseRounded style={{ fontSize: 20 }} />
              ) : (
                <MenuRounded style={{ fontSize: 20 }} />
              )}
            </MobileIcon>
          </RightActions>
        </NavbarContainer>
      </Nav>

      <MobileMenu $isOpen={isOpen} aria-hidden={!isOpen}>
        {NAV_LINKS.map((item) => (
          <NavLink
            key={`mobile-${item.href}`}
            href={item.href}
            onClick={() => setIsOpen(false)}
          >
            <em>{item.num}</em>
            {item.label}
          </NavLink>
        ))}
        <GithubButton
          href={Bio.github}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            background: theme.primary,
            color: theme.button_text,
            borderColor: theme.primary,
          }}
        >
          GitHub Profile ↗
        </GithubButton>
      </MobileMenu>
    </>
  );
};

export default Navbar;
