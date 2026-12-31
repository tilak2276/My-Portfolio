import React, { Suspense, lazy, useMemo, useRef } from "react";
import styled, { keyframes } from "styled-components";
import { Bio, SOCIAL_LINKS, skills } from "../../data/constants";
import Typewriter from "typewriter-effect";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowForwardRounded,
  DescriptionRounded,
  GitHub,
  Instagram,
  LinkedIn,
  Twitter,
} from "@mui/icons-material";
import { EASE_OUT } from "../../utils/motion";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import ScrambleText from "../ScrambleText";

const BoyAvatarCanvas = lazy(() => import("../canvas/BoyAvatar"));

const SOCIAL_ICONS = {
  github: GitHub,
  linkedin: LinkedIn,
  twitter: Twitter,
  instagram: Instagram,
};

const marqueeScroll = keyframes`
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(-50%, 0, 0);
  }
`;

const HeroSection = styled.section`
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 44px 24px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  perspective: 1400px;

  @media (max-width: 768px) {
    padding: 24px 16px 18px;
    gap: 20px;
  }

  @media (max-width: 480px) {
    padding: 18px 12px 14px;
    gap: 16px;
  }
`;

const DossierCard = styled(motion.div)`
  position: relative;
  width: 100%;
  max-width: 1200px;
  border-radius: 20px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? "rgba(27, 27, 25, 0.72)"
      : "rgba(255, 255, 255, 0.84)"};
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  padding: 24px 40px 44px;
  box-shadow: ${({ theme }) => theme.shadow};
  overflow: hidden;
  transform-origin: center center;
  will-change: transform;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    opacity: var(--ho, 0);
    background: radial-gradient(
      520px circle at var(--hx, 50%) var(--hy, 50%),
      ${({ theme }) => theme.primarySoft},
      transparent 65%
    );
    transition: opacity 260ms var(--ease-out);
  }

  > * {
    position: relative;
    z-index: 1;
  }

  @media (max-width: 960px) {
    padding: 20px 28px 32px;
  }

  @media (max-width: 540px) {
    padding: 14px 16px 22px;
    border-radius: 16px;
  }
`;

const TopMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px 16px;
  padding-bottom: 16px;
  margin-bottom: 40px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
  flex-wrap: wrap;

  @media (max-width: 960px) {
    margin-bottom: 24px;
  }

  @media (max-width: 600px) {
    justify-content: center;
    text-align: center;
    font-size: 12px;
    gap: 6px 12px;
    padding-bottom: 12px;
    margin-bottom: 20px;
  }
`;

const StatusText = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: ${({ theme }) => theme.text_secondary};
  text-transform: uppercase;
  letter-spacing: 0.06em;

  &::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: ${({ theme }) => theme.positive};
    box-shadow: ${({ theme }) =>
      theme.mode === "dark"
        ? "0 0 0 4px rgba(76, 195, 138, 0.18)"
        : "0 0 0 4px rgba(22, 163, 74, 0.16)"};
    flex-shrink: 0;
  }
`;

const HeroGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 48px;
  align-items: center;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  @media (max-width: 480px) {
    gap: 18px;
  }
`;

const LeftColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;

  @media (max-width: 960px) {
    order: 2;
    align-items: center;
    text-align: center;
  }
`;

const Eyebrow = styled(motion.span)`
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.primary};
  margin-bottom: 12px;
`;

const TitleMask = styled.div`
  overflow: hidden;
  padding-bottom: 0.14em;
  margin-bottom: 12px;
`;

const Title = styled(motion.h1)`
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(38px, 6.6vw, 76px);
  line-height: 1.08;
  letter-spacing: -0.028em;
  color: ${({ theme }) => theme.text_primary};
  margin: 0;
`;

const RoleLine = styled(motion.div)`
  font-family: var(--font-mono);
  font-size: clamp(16px, 1.7vw, 20px);
  color: ${({ theme }) => theme.primary};
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
  min-height: 30px;
  max-width: 100%;

  @media (max-width: 960px) {
    justify-content: center;
  }
`;

const RolePrompt = styled.span`
  color: ${({ theme }) => theme.text_muted};
`;

const SubTitle = styled(motion.p)`
  font-size: 16px;
  line-height: 1.65;
  color: ${({ theme }) => theme.text_secondary};
  max-width: 512px;
  margin-bottom: 32px;

  @media (max-width: 480px) {
    font-size: 14.5px;
    line-height: 1.55;
    margin-bottom: 20px;
  }
`;

const ButtonRow = styled(motion.div)`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;

  @media (max-width: 960px) {
    justify-content: center;
  }

  @media (max-width: 480px) {
    width: 100%;
    gap: 10px;
    margin-bottom: 18px;

    > a {
      flex: 1 1 0;
      padding: 0 14px;
      height: 44px;
      font-size: 13.5px;
      white-space: nowrap;
    }
  }

  @media (max-width: 340px) {
    flex-direction: column;
  }
`;

const PrimaryButton = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 24px;
  border-radius: 8px;
  background: ${({ theme }) => theme.primary};
  color: ${({ theme }) => (theme.mode === "dark" ? "#141413" : "#FFFFFF")};
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24);
  transition: opacity 160ms var(--ease-out), transform 120ms var(--ease-out);

  &:hover {
    opacity: 0.92;
  }

  &:active {
    transform: scale(0.98);
  }
`;

const SecondaryButton = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 24px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  transition: border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out), transform 120ms var(--ease-out);

  svg {
    transition: transform 160ms var(--ease-out);
  }

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    background: ${({ theme }) => theme.card_light};
  }

  &:hover svg {
    transform: translateX(3px);
  }

  &:active {
    transform: scale(0.98);
  }
`;

const SocialRow = styled(motion.div)`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;

  @media (max-width: 960px) {
    justify-content: center;
  }
`;

const SocialIconLink = styled.a`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_secondary};
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out),
    background-color 160ms var(--ease-out), transform 120ms var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    color: ${({ theme }) => theme.primary};
    background: ${({ theme }) => theme.card_light};
  }

  &:active {
    transform: scale(0.97);
  }

  @media (pointer: coarse), (max-width: 600px) {
    width: 44px;
    height: 44px;
  }
`;

const RightColumn = styled(motion.div)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-width: 0;

  @media (max-width: 960px) {
    order: 1;
  }
`;

const AvatarOrbitFrame = styled.div`
  position: relative;
  width: clamp(276px, 34vw, 392px);
  aspect-ratio: 1 / 1;
  border-radius: 50%;
  border: 1px solid ${({ theme }) => theme.primaryBorder};
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? "rgba(20, 20, 19, 0.55)"
      : "rgba(245, 242, 235, 0.72)"};
  overflow: hidden;

  @media (max-width: 960px) {
    width: clamp(220px, 36vw, 290px);
  }

  @media (max-width: 480px) {
    width: min(210px, 58vw);
  }
`;

const AvatarFallback = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
`;

const AvatarCaption = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
  text-align: center;
`;

const TickerOuter = styled.div`
  width: 100%;
  max-width: 1200px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? "rgba(27, 27, 25, 0.64)"
      : "rgba(255, 255, 255, 0.72)"};
  overflow: hidden;
  padding: 12px 0;
  mask-image: linear-gradient(
    to right,
    transparent 0%,
    #000 8%,
    #000 92%,
    transparent 100%
  );
  -webkit-mask-image: linear-gradient(
    to right,
    transparent 0%,
    #000 8%,
    #000 92%,
    transparent 100%
  );

  &:hover > div {
    animation-play-state: paused;
  }
`;

const TickerTrack = styled.div`
  display: flex;
  width: max-content;
  align-items: center;
  animation: ${marqueeScroll} 36s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    flex-wrap: wrap;
    width: 100%;
    justify-content: center;
    padding: 0 16px;
  }
`;

const TickerItem = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 24px;
  padding-right: 24px;
  font-family: var(--font-mono);
  font-size: 13px;
  color: ${({ theme }) => theme.text_secondary};
  white-space: nowrap;

  &::after {
    content: "";
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: ${({ theme }) => theme.primary};
    opacity: 0.75;
    flex-shrink: 0;
  }
`;

const stagger = (delay) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay, ease: EASE_OUT },
});

const Hero = () => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef(null);
  const cardRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const cardY = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const cardScale = useTransform(scrollYProgress, [0, 1], [1, 0.985]);
  const avatarY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  // Subtle weighted beam-balance tilt pivoted at the card center
  const balanceSpring = { stiffness: 150, damping: 20, mass: 1.0 };
  const tiltZRaw = useMotionValue(0);
  const tiltYRaw = useMotionValue(0);
  const tiltXRaw = useMotionValue(0);
  const tiltZ = useSpring(tiltZRaw, balanceSpring);
  const tiltY = useSpring(tiltYRaw, balanceSpring);
  const tiltX = useSpring(tiltXRaw, balanceSpring);

  const handleBeamMove = (e) => {
    if (prefersReducedMotion || e.pointerType === "touch" || !cardRef.current) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const px = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const py = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    const nx = (px - 0.5) * 2; // -1 left edge, +1 right edge
    const ny = (py - 0.5) * 2; // -1 top edge, +1 bottom edge

    // Gentle dip toward the weighted side without disturbing readability
    tiltZRaw.set(nx * 0.65);
    tiltYRaw.set(nx * 1.4);
    tiltXRaw.set(-ny * 0.75);

    cardRef.current.style.setProperty("--hx", `${(px * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty("--hy", `${(py * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty("--ho", "1");
  };

  const handleBeamLeave = () => {
    tiltZRaw.set(0);
    tiltYRaw.set(0);
    tiltXRaw.set(0);
    if (cardRef.current) {
      cardRef.current.style.setProperty("--ho", "0");
    }
  };

  const techList = useMemo(() => {
    const names = skills.flatMap((group) => group.skills.map((s) => s.name));
    return prefersReducedMotion ? names : [...names, ...names];
  }, [prefersReducedMotion]);

  return (
    <HeroSection id="About" ref={sectionRef}>
      <DossierCard
        ref={cardRef}
        onPointerMove={handleBeamMove}
        onPointerLeave={handleBeamLeave}
        style={
          prefersReducedMotion
            ? undefined
            : {
                y: cardY,
                scale: cardScale,
                transformPerspective: 1400,
                rotateZ: tiltZ,
                rotateY: tiltY,
                rotateX: tiltX,
              }
        }
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.46, ease: EASE_OUT }}
      >
        <TopMeta>
          <span>
            <ScrambleText text="00 / Portfolio dossier" duration={560} />
          </span>
          <StatusText>Open to opportunities</StatusText>
        </TopMeta>

        <HeroGrid>
          <LeftColumn>
            <Eyebrow {...stagger(0.06)}>
              <ScrambleText text="Developer & Designer" duration={480} />
            </Eyebrow>
            <TitleMask>
              <Title
                initial={
                  prefersReducedMotion ? false : { y: "105%", opacity: 0 }
                }
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.62, delay: 0.1, ease: EASE_OUT }}
              >
                {Bio.name}
              </Title>
            </TitleMask>
            <RoleLine {...stagger(0.16)}>
              <RolePrompt aria-hidden="true">&gt;</RolePrompt>
              {prefersReducedMotion ? (
                <span>{Bio.roles[0]}</span>
              ) : (
                <Typewriter
                  options={{
                    strings: Bio.roles,
                    autoStart: true,
                    loop: true,
                    delay: 55,
                    deleteSpeed: 30,
                  }}
                />
              )}
            </RoleLine>
            <SubTitle {...stagger(0.2)}>{Bio.description}</SubTitle>

            <ButtonRow {...stagger(0.24)}>
              <PrimaryButton
                href={Bio.resume}
                target="_blank"
                rel="noopener noreferrer"
              >
                <DescriptionRounded style={{ fontSize: 18 }} />
                View resume
              </PrimaryButton>
              <SecondaryButton href="#Contact">
                Get in touch
                <ArrowForwardRounded style={{ fontSize: 18 }} />
              </SecondaryButton>
            </ButtonRow>

            <SocialRow {...stagger(0.28)}>
              {SOCIAL_LINKS.map((item) => {
                const IconComp = SOCIAL_ICONS[item.id];
                return (
                  <SocialIconLink
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                  >
                    {IconComp && <IconComp style={{ fontSize: 18 }} />}
                  </SocialIconLink>
                );
              })}
            </SocialRow>
          </LeftColumn>

          <RightColumn
            style={prefersReducedMotion ? undefined : { y: avatarY }}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.14, ease: EASE_OUT }}
          >
            <AvatarOrbitFrame data-cursor="Drag to rotate">
              <Suspense
                fallback={<AvatarFallback>Loading 3D avatar</AvatarFallback>}
              >
                <BoyAvatarCanvas />
              </Suspense>
            </AvatarOrbitFrame>
            <AvatarCaption>Interactive 3D avatar · Drag to rotate</AvatarCaption>
          </RightColumn>
        </HeroGrid>
      </DossierCard>

      <TickerOuter aria-label="Technologies used">
        <TickerTrack>
          {techList.map((name, idx) => (
            <TickerItem key={`${name}-${idx}`}>{name}</TickerItem>
          ))}
        </TickerTrack>
      </TickerOuter>
    </HeroSection>
  );
};

export default Hero;
