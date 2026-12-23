import React from "react";
import styled, { keyframes } from "styled-components";
import { Bio } from "../../data/constants";
import Typewriter from "typewriter-effect";
import BoyAvatarCanvas from "../canvas/BoyAvatar";
import { motion } from "framer-motion";
import {
  ArrowForwardRounded,
  DescriptionRounded,
  GitHub,
  Instagram,
  LinkedIn,
  Twitter,
} from "@mui/icons-material";

const HeroSection = styled.section`
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 56px 24px 0;
  display: flex;
  flex-direction: column;
  align-items: center;

  @media (max-width: 768px) {
    padding: 36px 20px 0;
  }

  @media (max-width: 480px) {
    padding: 24px 16px 0;
  }
`;

const DossierFrame = styled.div`
  position: relative;
  width: 100%;
  max-width: 1180px;
  padding: 40px 36px 48px;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 20px;
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? "rgba(27, 27, 25, 0.55)"
      : "rgba(255, 255, 255, 0.72)"};
  backdrop-filter: blur(8px);

  @media (max-width: 900px) {
    padding: 28px 22px 34px;
  }

  @media (max-width: 480px) {
    padding: 20px 16px 26px;
    border-radius: 16px;
  }
`;

const FrameHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px 12px;
  margin-bottom: 32px;
  padding-bottom: 14px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.text_muted};
  text-transform: uppercase;
  flex-wrap: wrap;

  @media (max-width: 480px) {
    font-size: 10.5px;
    margin-bottom: 22px;
  }
`;

const StatusPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: ${({ theme }) => theme.text_secondary};

  &::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #22c55e;
    box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.16);
  }
`;

const HeroGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.9fr);
  gap: 40px;
  align-items: center;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 36px;
  }
`;

const LeftGridItem = styled(motion.div)`
  min-width: 0;

  @media (max-width: 900px) {
    order: 2;
  }
`;

const RightGridItem = styled(motion.div)`
  min-width: 0;

  @media (max-width: 900px) {
    order: 1;
  }
`;

const LeftColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  @media (max-width: 900px) {
    align-items: center;
    text-align: center;
  }
`;

const Eyebrow = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.primary};
  margin-bottom: 14px;

  @media (max-width: 480px) {
    font-size: 11px;
  }
`;

const Title = styled.h1`
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(36px, 6vw, 68px);
  line-height: 1.05;
  letter-spacing: -0.025em;
  color: ${({ theme }) => theme.text_primary};
  margin-bottom: 16px;
`;

const RoleLine = styled.div`
  font-family: var(--font-mono);
  font-size: clamp(13.5px, 1.8vw, 17px);
  color: ${({ theme }) => theme.text_secondary};
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 22px;
  min-height: 28px;
  max-width: 100%;

  @media (max-width: 900px) {
    justify-content: center;
  }
`;

const RoleAccent = styled.span`
  color: ${({ theme }) => theme.primary};
  font-weight: 500;
`;

const SubTitle = styled.p`
  font-size: 16px;
  line-height: 1.7;
  color: ${({ theme }) => theme.text_secondary};
  max-width: 540px;
  margin-bottom: 30px;

  @media (max-width: 480px) {
    font-size: 14.5px;
    line-height: 1.65;
    margin-bottom: 24px;
  }
`;

const ButtonRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 26px;

  @media (max-width: 900px) {
    justify-content: center;
  }

  @media (max-width: 420px) {
    width: 100%;
    flex-direction: column;
  }
`;

const PrimaryButton = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 22px;
  border-radius: 10px;
  background: ${({ theme }) => theme.button};
  color: ${({ theme }) => theme.button_text};
  font-family: var(--font-body);
  font-size: 14.5px;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.2s ease, opacity 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    opacity: 0.92;
  }
`;

const SecondaryButton = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 22px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  background: transparent;
  color: ${({ theme }) => theme.text_primary};
  font-family: var(--font-body);
  font-size: 14.5px;
  font-weight: 500;
  text-decoration: none;
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: ${({ theme }) => theme.primary};
    color: ${({ theme }) => theme.primary};
    transform: translateY(-2px);
  }
`;

const SocialRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;

  @media (max-width: 900px) {
    justify-content: center;
  }
`;

const SocialIconLink = styled.a`
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text_secondary};
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: ${({ theme }) => theme.primary};
    color: ${({ theme }) => theme.primary};
    transform: translateY(-2px);
  }
`;

const RightColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
`;

const AvatarStage = styled.div`
  width: min(380px, 100%);
  aspect-ratio: 1 / 1;
  border-radius: 50%;
  border: 1px solid ${({ theme }) => theme.primaryBorder};
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? "radial-gradient(circle at 50% 42%, rgba(155, 122, 242, 0.22) 0%, rgba(27, 27, 25, 0.55) 62%, rgba(20, 20, 19, 0.2) 100%)"
      : "radial-gradient(circle at 50% 42%, rgba(99, 56, 204, 0.14) 0%, rgba(242, 239, 232, 0.85) 66%, rgba(251, 249, 245, 0.4) 100%)"};
  box-shadow: ${({ theme }) =>
    theme.mode === "dark"
      ? "0 0 60px rgba(155, 122, 242, 0.14)"
      : "0 18px 48px rgba(24, 23, 21, 0.08)"};
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 900px) {
    width: min(320px, 78vw);
  }

  @media (max-width: 480px) {
    width: min(260px, 78vw);
  }
`;

const FigureCaption = styled.span`
  font-family: var(--font-mono);
  font-size: 11px;
  color: ${({ theme }) => theme.text_muted};
  letter-spacing: 0.02em;
  text-align: center;
`;

const scrollLeft = keyframes`
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
`;

const MarqueeOuter = styled.div`
  width: 100%;
  max-width: 1180px;
  margin-top: 22px;
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  background: ${({ theme }) => theme.card};
  padding: 13px 0;
  mask-image: linear-gradient(
    to right,
    transparent,
    black 8%,
    black 92%,
    transparent
  );
  -webkit-mask-image: linear-gradient(
    to right,
    transparent,
    black 8%,
    black 92%,
    transparent
  );

  @media (max-width: 480px) {
    padding: 10px 0;
    margin-top: 16px;
  }
`;

const MarqueeTrack = styled.div`
  display: flex;
  width: max-content;
  animation: ${scrollLeft} 32s linear infinite;

  &:hover {
    animation-play-state: paused;
  }
`;

const MarqueeItem = styled.span`
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: ${({ theme }) => theme.text_secondary};
  padding: 0 22px;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 22px;

  &::after {
    content: "•";
    color: ${({ theme }) => theme.primary};
    font-size: 11px;
  }

  @media (max-width: 480px) {
    font-size: 11.5px;
    padding: 0 14px;
    gap: 14px;
  }
`;

const MARQUEE_STACK = [
  "React",
  "Next.js",
  "Node.js",
  "Express.js",
  "Python",
  "Django",
  "Java",
  "Kotlin",
  "Jetpack Compose",
  "PostgreSQL",
  "MongoDB",
  "Firebase",
  "Docker",
  "Kubernetes",
  "AWS",
  "Figma",
];

const Hero = () => {
  return (
    <HeroSection id="About">
      <DossierFrame>
        <FrameHeader>
          <span>Portfolio Dossier</span>
          <StatusPill>Open to Opportunities · B.Tech CSE</StatusPill>
        </FrameHeader>

        <HeroGrid>
          <LeftGridItem
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <LeftColumn>
              <Eyebrow>Bhubaneswar, India · Developer & Designer</Eyebrow>
              <Title>{Bio.name}</Title>
              <RoleLine>
                <span>&gt;</span>
                <RoleAccent>
                  <Typewriter
                    options={{
                      strings: Bio.roles,
                      autoStart: true,
                      loop: true,
                      delay: 55,
                      deleteSpeed: 30,
                    }}
                  />
                </RoleAccent>
              </RoleLine>
              <SubTitle>{Bio.description}</SubTitle>

              <ButtonRow>
                <PrimaryButton
                  href={Bio.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <DescriptionRounded style={{ fontSize: 18 }} />
                  View Resume
                </PrimaryButton>
                <SecondaryButton href="#Contact">
                  Get in Touch
                  <ArrowForwardRounded style={{ fontSize: 18 }} />
                </SecondaryButton>
              </ButtonRow>

              <SocialRow>
                <SocialIconLink
                  href={Bio.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                >
                  <GitHub style={{ fontSize: 18 }} />
                </SocialIconLink>
                <SocialIconLink
                  href={Bio.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <LinkedIn style={{ fontSize: 18 }} />
                </SocialIconLink>
                <SocialIconLink
                  href={Bio.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                >
                  <Twitter style={{ fontSize: 18 }} />
                </SocialIconLink>
                <SocialIconLink
                  href={Bio.insta}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <Instagram style={{ fontSize: 18 }} />
                </SocialIconLink>
              </SocialRow>
            </LeftColumn>
          </LeftGridItem>

          <RightGridItem
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          >
            <RightColumn>
              <AvatarStage>
                <BoyAvatarCanvas />
              </AvatarStage>
              <FigureCaption>
                Interactive 3D Avatar · Drag to rotate
              </FigureCaption>
            </RightColumn>
          </RightGridItem>
        </HeroGrid>
      </DossierFrame>

      <MarqueeOuter aria-label="Core technologies">
        <MarqueeTrack>
          {[...MARQUEE_STACK, ...MARQUEE_STACK].map((item, idx) => (
            <MarqueeItem key={`marquee-${idx}`}>{item}</MarqueeItem>
          ))}
        </MarqueeTrack>
      </MarqueeOuter>
    </HeroSection>
  );
};

export default Hero;
