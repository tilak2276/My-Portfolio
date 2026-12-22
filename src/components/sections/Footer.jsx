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
  padding: 40px 24px 36px;
  display: flex;
  justify-content: center;
`;

const FooterWrapper = styled.div`
  width: 100%;
  max-width: 1180px;
  display: flex;
  flex-direction: column;
  gap: 22px;
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px;
`;

const Logo = styled.div`
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 500;
  color: ${({ theme }) => theme.text_primary};
`;

const Nav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
`;

const NavLink = styled.a`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_secondary};
  text-decoration: none;
  transition: color 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.primary};
  }
`;

const BottomRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding-top: 18px;
  border-top: 1px solid ${({ theme }) => theme.border};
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
  transition: color 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.primary};
  }
`;

const Copyright = styled.p`
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: ${({ theme }) => theme.text_muted};
`;

const Attribution = styled.p`
  font-family: var(--font-mono);
  font-size: 11px;
  color: ${({ theme }) => theme.text_muted};
  line-height: 1.5;

  a {
    color: ${({ theme }) => theme.primary};
    text-decoration: none;
    &:hover {
      text-decoration: underline;
    }
  }
`;

const Footer = () => {
  return (
    <FooterContainer>
      <FooterWrapper>
        <TopRow>
          <Logo>{Bio.name}</Logo>
          <Nav aria-label="Footer">
            <NavLink href="#About">00. About</NavLink>
            <NavLink href="#Skills">01. Skills</NavLink>
            <NavLink href="#Experience">02. Experience</NavLink>
            <NavLink href="#Projects">03. Projects</NavLink>
            <NavLink href="#Education">04. Education</NavLink>
            <NavLink href="#Playground">05. Playground</NavLink>
            <NavLink href="#Contact">06. Contact</NavLink>
          </Nav>
        </TopRow>

        <BottomRow>
          <Copyright>
            &copy; {new Date().getFullYear()} {Bio.name}. All rights reserved.
          </Copyright>

          <SocialMediaIcons>
            <SocialMediaIcon
              href={Bio.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <GitHub style={{ fontSize: 19 }} />
            </SocialMediaIcon>
            <SocialMediaIcon
              href={Bio.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <LinkedIn style={{ fontSize: 19 }} />
            </SocialMediaIcon>
            <SocialMediaIcon
              href={Bio.twitter}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
            >
              <Twitter style={{ fontSize: 19 }} />
            </SocialMediaIcon>
            <SocialMediaIcon
              href={Bio.insta}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Instagram style={{ fontSize: 19 }} />
            </SocialMediaIcon>
            <SocialMediaIcon
              href={Bio.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <FacebookRounded style={{ fontSize: 19 }} />
            </SocialMediaIcon>
          </SocialMediaIcons>
        </BottomRow>

        <Attribution>
          3D planet based on{" "}
          <a
            href="https://sketchfab.com/3d-models/stylized-planet-789725db86f547fc9163b00f302c3e70"
            target="_blank"
            rel="noopener noreferrer"
          >
            Stylized planet
          </a>{" "}
          by{" "}
          <a
            href="https://sketchfab.com/cmzw"
            target="_blank"
            rel="noopener noreferrer"
          >
            cmzw
          </a>{" "}
          licensed under{" "}
          <a
            href="http://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noopener noreferrer"
          >
            CC-BY-4.0
          </a>
          .
        </Attribution>
      </FooterWrapper>
    </FooterContainer>
  );
};

export default Footer;
