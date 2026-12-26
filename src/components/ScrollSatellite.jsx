import React, { useCallback, useEffect, useRef, useState } from "react";
import styled, { keyframes, useTheme } from "styled-components";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../utils/motion";

const SECTION_IDS = [
  { id: "About", label: "About" },
  { id: "Skills", label: "Skills" },
  { id: "Experience", label: "Experience" },
  { id: "Projects", label: "Projects" },
  { id: "Education", label: "Education" },
  { id: "Playground", label: "Playground" },
  { id: "Contact", label: "Contact" },
];

const pingWave = keyframes`
  0% {
    transform: scale(0.8);
    opacity: 0.8;
  }
  100% {
    transform: scale(2.1);
    opacity: 0;
  }
`;

const Container = styled.div`
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 12px;

  @media (max-width: 640px) {
    right: 12px;
    bottom: 12px;
    gap: 8px;
  }
`;

const TelemetryPill = styled(motion.div)`
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? "rgba(20, 20, 19, 0.9)"
      : "rgba(251, 249, 245, 0.94)"};
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_primary};
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 8px;
  pointer-events: none;
  box-shadow: ${({ theme }) => theme.shadow};

  span.hint {
    color: ${({ theme }) => theme.primary};
  }

  @media (max-width: 640px) {
    display: none;
  }
`;

const HubButton = styled.button`
  position: relative;
  width: 92px;
  height: 92px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: transform 180ms var(--ease-out);

  &:hover {
    transform: scale(1.06);
  }

  &:active {
    transform: scale(0.95);
  }

  @media (max-width: 640px) {
    width: 68px;
    height: 68px;
  }
`;

const PingRing = styled.span`
  position: absolute;
  inset: 12px;
  border-radius: 50%;
  border: 1.5px solid ${({ theme }) => theme.primary};
  pointer-events: none;
  animation: ${pingWave} 650ms var(--ease-out) forwards;
`;

const OrbitRing = styled.svg`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
`;

const CenterBadge = styled.div`
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid
    ${({ theme, $hovered }) =>
      $hovered ? theme.primaryBorder : theme.border_strong};
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? "rgba(20, 20, 19, 0.88)"
      : "rgba(251, 249, 245, 0.92)"};
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $hovered }) =>
    $hovered ? theme.primary : theme.text_primary};
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out);
  pointer-events: none;

  @media (max-width: 640px) {
    width: 30px;
    height: 30px;
    font-size: 9px;
  }
`;

const OrbitArm = styled(motion.div)`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  will-change: transform;
  pointer-events: none;
`;

const SatelliteWrap = styled.div`
  transform: translateY(-9px);
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 640px) {
    transform: translateY(-8px) scale(0.78);
  }
`;

const ScrollSatellite = () => {
  const theme = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  const scrollVelocity = useVelocity(scrollYProgress);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 200,
    damping: 30,
  });

  const rotate = useTransform(smoothProgress, [0, 1], [0, 360]);
  const dashOffset = useTransform(smoothProgress, [0, 1], [238.76, 0]);
  const thrusterOpacity = useTransform(
    smoothVelocity,
    [-1.4, -0.1, 0, 0.1, 1.4],
    [1, 0.25, 0, 0.25, 1]
  );

  const [pct, setPct] = useState(0);
  const [sectionLabel, setSectionLabel] = useState("About");
  const [hovered, setHovered] = useState(false);
  const [pingKey, setPingKey] = useState(0);
  const pingTimeoutRef = useRef(null);
  const [showPing, setShowPing] = useState(false);

  useEffect(() => {
    const unsub = scrollYProgress.on("change", (latest) => {
      setPct(Math.round(Math.max(0, Math.min(1, latest)) * 100));
    });
    return () => unsub();
  }, [scrollYProgress]);

  useEffect(() => {
    const updateSection = () => {
      const marker = window.scrollY + window.innerHeight * 0.4;
      let current = SECTION_IDS[0].label;
      for (const s of SECTION_IDS) {
        const el = document.getElementById(s.id);
        if (el && el.offsetTop <= marker) {
          current = s.label;
        }
      }
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        current = SECTION_IDS[SECTION_IDS.length - 1].label;
      }
      setSectionLabel(current);
    };

    updateSection();
    window.addEventListener("scroll", updateSection, { passive: true });
    return () => window.removeEventListener("scroll", updateSection);
  }, []);

  useEffect(() => {
    return () => {
      if (pingTimeoutRef.current) clearTimeout(pingTimeoutRef.current);
    };
  }, []);

  const handleClick = useCallback(() => {
    if (!reducedMotion) {
      setPingKey((k) => k + 1);
      setShowPing(true);
      if (pingTimeoutRef.current) clearTimeout(pingTimeoutRef.current);
      pingTimeoutRef.current = setTimeout(() => setShowPing(false), 700);
    }

    if (pct >= 10) {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    } else {
      const next = document.getElementById("Skills");
      if (next) {
        next.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }
    }
  }, [pct, reducedMotion]);

  const isDark = theme.mode === "dark";
  const bodyFill = isDark ? "#F4F1EA" : "#181715";
  const panelFill = theme.primary;
  const trimStroke = isDark ? "#141413" : "#FBF9F5";
  const isAtTop = pct < 10;

  return (
    <Container
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <AnimatePresence>
        {hovered && (
          <TelemetryPill
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
          >
            <span>{sectionLabel}</span>
            <span className="hint">
              {isAtTop ? "↓ Explore" : "↑ Launch top"}
            </span>
          </TelemetryPill>
        )}
      </AnimatePresence>

      <HubButton
        type="button"
        onClick={handleClick}
        aria-label={
          isAtTop
            ? "Scroll down to Skills section"
            : `Launch back to top (currently ${pct}% scrolled)`
        }
      >
        {showPing && <PingRing key={pingKey} aria-hidden="true" />}

        <OrbitRing viewBox="0 0 92 92" aria-hidden="true">
          <circle
            cx="46"
            cy="46"
            r="38"
            fill="none"
            stroke={theme.border_strong}
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <motion.circle
            cx="46"
            cy="46"
            r="38"
            fill="none"
            stroke={theme.primary}
            strokeWidth={hovered ? "2" : "1.5"}
            strokeLinecap="round"
            strokeDasharray="238.76"
            style={{
              strokeDashoffset: reducedMotion
                ? 238.76 - (pct / 100) * 238.76
                : dashOffset,
              rotate: -90,
              transformOrigin: "46px 46px",
            }}
          />
        </OrbitRing>

        <OrbitArm style={{ rotate: reducedMotion ? 0 : rotate }}>
          <SatelliteWrap>
            <svg
              width="34"
              height="20"
              viewBox="0 0 34 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Velocity-reactive thruster trail */}
              {!reducedMotion && (
                <motion.polygon
                  points="8,10 1,7 1,13"
                  fill={theme.accent}
                  style={{ opacity: thrusterOpacity }}
                />
              )}
              {/* Left solar wing */}
              <rect
                x="4"
                y="6"
                width="7"
                height="6"
                rx="1"
                fill={panelFill}
                stroke={trimStroke}
                strokeWidth="0.6"
              />
              <line
                x1="7.5"
                y1="6"
                x2="7.5"
                y2="12"
                stroke={trimStroke}
                strokeWidth="0.5"
                opacity="0.6"
              />
              {/* Right solar wing */}
              <rect
                x="23"
                y="6"
                width="7"
                height="6"
                rx="1"
                fill={panelFill}
                stroke={trimStroke}
                strokeWidth="0.6"
              />
              <line
                x1="26.5"
                y1="6"
                x2="26.5"
                y2="12"
                stroke={trimStroke}
                strokeWidth="0.5"
                opacity="0.6"
              />
              {/* Struts */}
              <line x1="11" y1="9" x2="13.5" y2="9" stroke={bodyFill} strokeWidth="1.2" />
              <line x1="20.5" y1="9" x2="23" y2="9" stroke={bodyFill} strokeWidth="1.2" />
              {/* Main satellite body */}
              <rect
                x="13.5"
                y="5"
                width="7"
                height="8"
                rx="1.5"
                fill={bodyFill}
                stroke={trimStroke}
                strokeWidth="0.6"
              />
              {/* Inward dish antenna */}
              <line x1="17" y1="13" x2="17" y2="15.5" stroke={bodyFill} strokeWidth="1" />
              <path
                d="M14.5 16 Q17 14.3 19.5 16"
                stroke={theme.accent}
                strokeWidth="1.2"
                fill="none"
                strokeLinecap="round"
              />
              {/* Signal wave on hover */}
              {hovered && (
                <path
                  d="M13 18 Q17 15.8 21 18"
                  stroke={theme.accent}
                  strokeWidth="0.9"
                  fill="none"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              )}
              {/* Beacon tip */}
              <circle cx="17" cy="3.2" r="1.2" fill={theme.positive} />
              <line x1="17" y1="4.4" x2="17" y2="5" stroke={bodyFill} strokeWidth="0.8" />
            </svg>
          </SatelliteWrap>
        </OrbitArm>

        <CenterBadge $hovered={hovered}>
          {hovered ? (isAtTop ? "↓" : "↑") : `${String(pct).padStart(2, "0")}%`}
        </CenterBadge>
      </HubButton>
    </Container>
  );
};

export default React.memo(ScrollSatellite);
