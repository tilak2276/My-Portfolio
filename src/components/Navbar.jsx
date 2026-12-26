import React, { useEffect, useState } from "react";
import styled, { useTheme } from "styled-components";
import { Bio } from "../data/constants";
import {
  CloseRounded,
  DarkModeRounded,
  LightModeRounded,
  MenuRounded,
  SearchRounded,
} from "@mui/icons-material";

const SkipLink = styled.a`
  position: fixed;
  top: -64px;
  left: 16px;
  z-index: 100;
  height: 36px;
  padding: 0 16px;
  border-radius: 8px;
  background: ${({ theme }) => theme.button};
  color: ${({ theme }) => theme.button_text};
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  transition: top 160ms var(--ease-out);

  &:focus {
    top: 12px;
  }
`;

const Nav = styled.header`
  background-color: ${({ theme }) => theme.bgNav};
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid ${({ theme }) => theme.border};
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: sticky;
  top: 0;
  z-index: 50;
  transition: background-color 200ms var(--ease-out),
    border-color 200ms var(--ease-out);
`;

const NavbarContainer = styled.div`
  width: 100%;
  max-width: 1200px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  @media screen and (max-width: 600px) {
    padding: 0 16px;
    gap: 12px;
  }
`;

const NavLogo = styled.a`
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 500;
  letter-spacing: -0.015em;
  text-decoration: none;
  color: ${({ theme }) => theme.text_primary};
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  min-width: 0;
  transition: color 160ms var(--ease-out);

  span {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &:hover {
    color: ${({ theme }) => theme.primary};
  }

  @media screen and (max-width: 600px) {
    font-size: 18px;
  }
`;

const LogoMark = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: ${({ theme }) => theme.primary};
  display: inline-block;
  flex-shrink: 0;
`;

const NavItems = styled.nav`
  display: flex;
  align-items: center;
  gap: 24px;

  @media screen and (max-width: 1060px) {
    gap: 16px;
  }

  @media screen and (max-width: 900px) {
    display: none;
  }
`;

const NavLink = styled.a`
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 400;
  color: ${({ theme }) => theme.text_secondary};
  text-decoration: none;
  transition: color 160ms var(--ease-out);
  white-space: nowrap;

  &:hover {
    color: ${({ theme }) => theme.text_primary};
  }
`;

const RightActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`;

const CmdButton = styled.button`
  height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.card};
  color: ${({ theme }) => theme.text_secondary};
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 12px;
  cursor: pointer;
  transition: border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out), color 160ms var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
    color: ${({ theme }) => theme.text_primary};
    background: ${({ theme }) => theme.card_light};
  }

  @media screen and (max-width: 600px) {
    padding: 0;
    width: 36px;
    justify-content: center;

    span {
      display: none;
    }
  }
`;

const ThemeToggle = styled.button`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.card};
  color: ${({ theme }) => theme.text_secondary};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out), color 160ms var(--ease-out),
    transform 120ms var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
    color: ${({ theme }) => theme.text_primary};
    background: ${({ theme }) => theme.card_light};
  }

  &:active {
    transform: scale(0.97);
  }
`;

const GithubButton = styled.a`
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  height: 36px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  color: ${({ theme }) => theme.text_primary};
  background: ${({ theme }) => theme.card};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  padding: 0 16px;
  text-decoration: none;
  white-space: nowrap;
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out),
    background-color 160ms var(--ease-out), transform 120ms var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    background: ${({ theme }) => theme.card_light};
  }

  &:active {
    transform: scale(0.98);
  }

  @media screen and (max-width: 900px) {
    display: none;
  }
`;

const MobileIcon = styled.button`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.card};
  color: ${({ theme }) => theme.text_primary};
  display: none;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
    background: ${({ theme }) => theme.card_light};
  }

  @media screen and (max-width: 900px) {
    display: flex;
  }
`;

const MobileMenu = styled.div`
  position: fixed;
  top: 64px;
  left: 0;
  right: 0;
  max-height: calc(100dvh - 64px);
  overflow-y: auto;
  background: ${({ theme }) => theme.bg};
  border-bottom: 1px solid ${({ theme }) => theme.border_strong};
  padding: 16px 24px 24px;
  display: none;
  flex-direction: column;
  gap: 8px;
  transition: transform 200ms var(--ease-out), opacity 200ms var(--ease-out);
  transform: ${({ $isOpen }) =>
    $isOpen ? "translateY(0)" : "translateY(-8px)"};
  opacity: ${({ $isOpen }) => ($isOpen ? 1 : 0)};
  visibility: ${({ $isOpen }) => ($isOpen ? "visible" : "hidden")};
  pointer-events: ${({ $isOpen }) => ($isOpen ? "auto" : "none")};
  z-index: 49;

  @media screen and (max-width: 900px) {
    display: flex;
  }

  @media screen and (max-width: 600px) {
    padding: 16px 16px 24px;
  }

  ${NavLink} {
    font-size: 15px;
    padding: 8px 0;
  }

  ${GithubButton} {
    display: inline-flex;
    width: fit-content;
    margin-top: 8px;
  }
`;

const NAV_LINKS = [
  { label: "Skills", href: "#Skills" },
  { label: "Experience", href: "#Experience" },
  { label: "Projects", href: "#Projects" },
  { label: "Education", href: "#Education" },
  { label: "Playground", href: "#Playground" },
  { label: "Contact", href: "#Contact" },
];

const Navbar = ({ isDark, onToggleTheme, onOpenPalette }) => {
  const [isOpen, setIsOpen] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 900) setIsOpen(false);
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <SkipLink href="#main-content">Skip to content</SkipLink>
      <Nav>
        <NavbarContainer>
          <NavLogo
            href="#About"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <LogoMark aria-hidden="true" />
            <span>{Bio.name}</span>
          </NavLogo>

          <NavItems aria-label="Primary">
            {NAV_LINKS.map((item) => (
              <NavLink key={item.href} href={item.href}>
                {item.label}
              </NavLink>
            ))}
          </NavItems>

          <RightActions>
            {onOpenPalette && (
              <CmdButton
                type="button"
                onClick={onOpenPalette}
                aria-label="Open quick search (Ctrl+K)"
                title="Quick jump (Ctrl+K)"
              >
                <SearchRounded style={{ fontSize: 16 }} />
                <span>Ctrl K</span>
              </CmdButton>
            )}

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
              GitHub
            </GithubButton>

            <MobileIcon
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
            >
              {isOpen ? (
                <CloseRounded style={{ fontSize: 18 }} />
              ) : (
                <MenuRounded style={{ fontSize: 18 }} />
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
            {item.label}
          </NavLink>
        ))}
        <GithubButton
          href={Bio.github}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            background: theme.button,
            color: theme.button_text,
            borderColor: theme.button,
          }}
        >
          GitHub profile
        </GithubButton>
      </MobileMenu>
    </>
  );
};

export default Navbar;
