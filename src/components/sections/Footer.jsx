import React from "react";
import styled from "styled-components";
import { Bio } from "../../data/constants";
import {
  FacebookRounded,
  GitHub,
  Instagram,
  LinkedIn,
  Twitter,
} from "@mui/icons-material";

const FooterContainer = styled.footer`
  position: relative;
  z-index: 10;
  width: 100%;
  border-top: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.bg};
  padding: 40px 24px 32px;
  display: flex;
  justify-content: center;

  @media (max-width: 480px) {
    padding: 32px 16px 24px;
  }
`;

const FooterWrapper = styled.div`
  width: 100%;
  max-width: 1200px;
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
`;

const Logo = styled.div`
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 400;
  color: ${({ theme }) => theme.text_primary};
`;

const Nav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 16px 24px;

  @media (max-width: 600px) {
    gap: 12px 16px;
  }
`;

const NavLink = styled.a`
  font-family: var(--font-body);
  font-size: 13px;
  color: ${({ theme }) => theme.text_secondary};
  text-decoration: none;
  transition: color 160ms var(--ease-out);

  &:hover {
    color: ${({ theme }) => theme.text_primary};
  }
`;

const BottomRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding-top: 20px;
  border-top: 1px solid ${({ theme }) => theme.border};

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
`;

const SocialMediaIcons = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const SocialMediaIcon = styled.a`
  color: ${({ theme }) => theme.text_secondary};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 160ms var(--ease-out);

  &:hover {
    color: ${({ theme }) => theme.text_primary};
  }
`;

const Copyright = styled.p`
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.text_muted};
`;

const Footer = () => {
  return (
    <FooterContainer>
      <FooterWrapper>
        <TopRow>
          <Logo>{Bio.name}</Logo>
          <Nav aria-label="Footer">
            <NavLink href="#About">About</NavLink>
            <NavLink href="#Skills">Skills</NavLink>
            <NavLink href="#Experience">Experience</NavLink>
            <NavLink href="#Projects">Projects</NavLink>
            <NavLink href="#Education">Education</NavLink>
            <NavLink href="#Playground">Playground</NavLink>
            <NavLink href="#Contact">Contact</NavLink>
          </Nav>
        </TopRow>

        <BottomRow>
          <Copyright>
            &copy; {new Date().getFullYear()} {Bio.name}
          </Copyright>

          <SocialMediaIcons>
            <SocialMediaIcon
              href={Bio.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <GitHub style={{ fontSize: 18 }} />
            </SocialMediaIcon>
            <SocialMediaIcon
              href={Bio.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <LinkedIn style={{ fontSize: 18 }} />
            </SocialMediaIcon>
            <SocialMediaIcon
              href={Bio.twitter}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
            >
              <Twitter style={{ fontSize: 18 }} />
            </SocialMediaIcon>
            <SocialMediaIcon
              href={Bio.insta}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Instagram style={{ fontSize: 18 }} />
            </SocialMediaIcon>
            <SocialMediaIcon
              href={Bio.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <FacebookRounded style={{ fontSize: 18 }} />
            </SocialMediaIcon>
          </SocialMediaIcons>
        </BottomRow>
      </FooterWrapper>
    </FooterContainer>
  );
};

export default Footer;
