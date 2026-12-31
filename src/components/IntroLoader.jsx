import React, { useEffect, useRef, useState } from "react";
import styled, { keyframes, useTheme } from "styled-components";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../utils/motion";
import { acquireBodyScrollLock } from "../utils/scrollLock";

const SESSION_KEY = "portfolio-intro-seen";

const TOTAL_MS = 1200;
const TOTAL_S = "1.2s";

// --- Pure GPU-composited vector animations (0 JS per frame, 0 image assets) ---

const starFall = keyframes`
  from { transform: translate3d(0, -18vh, 0); }
  to { transform: translate3d(0, 118vh, 0); }
`;

const rocketFlight = keyframes`
  0% { transform: translate3d(0, 56vh, 0) scale(0.92); }
  22% { transform: translate3d(0, 4vh, 0) scale(1); }
  48% { transform: translate3d(0, -2vh, 0) scale(1.01); }
  64% { transform: translate3d(0, -48vh, 0) scale(0.96); }
  100% { transform: translate3d(0, -110vh, 0) scale(0.9); }
`;

const rocketJitter = keyframes`
  0%, 100% { transform: translate3d(-1.5px, 0, 0) rotate(-0.6deg); }
  50% { transform: translate3d(1.5px, 2px, 0) rotate(0.6deg); }
`;

const flameFlicker = keyframes`
  0%, 100% { transform: scaleY(1) scaleX(1); }
  35% { transform: scaleY(1.22) scaleX(0.92); }
  70% { transform: scaleY(0.88) scaleX(1.08); }
`;

const smokeSway = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) scaleX(1); }
  50% { transform: translate3d(0, 6px, 0) scaleX(1.06); }
`;

const cloudBackRise = keyframes`
  0%, 24% { transform: translate3d(0, 110%, 0); opacity: 1; }
  58%, 84% { transform: translate3d(0, -34%, 0); opacity: 1; }
  100% { transform: translate3d(0, -40%, 0); opacity: 0; }
`;

const cloudFrontRise = keyframes`
  0%, 32% { transform: translate3d(0, 115%, 0); opacity: 1; }
  62%, 86% { transform: translate3d(0, -30%, 0); opacity: 1; }
  100% { transform: translate3d(0, -38%, 0); opacity: 0; }
`;

const brandReveal = keyframes`
  0%, 50% { opacity: 0; transform: translate3d(0, 18px, 0) scale(0.96); }
  64%, 88% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
  100% { opacity: 0; transform: translate3d(0, -10px, 0) scale(1.02); }
`;

const sparklePop = keyframes`
  0%, 56% { opacity: 0; transform: scale(0) rotate(0deg); }
  70%, 88% { opacity: 1; transform: scale(1) rotate(12deg); }
  100% { opacity: 0; transform: scale(0.6) rotate(24deg); }
`;

// Deterministic starfield matching portfolio star tones (primary / lavender / bone)
const STARS = [
  { x: "7%", s: 4, role: "bone", d: "1.5s", dl: "-0.3s" },
  { x: "14%", s: 6, role: "primary", d: "1.9s", dl: "-1.1s" },
  { x: "21%", s: 3, role: "star", d: "1.2s", dl: "-0.6s" },
  { x: "29%", s: 5, role: "bone", d: "1.7s", dl: "-0.9s" },
  { x: "34%", s: 4, role: "accent", d: "1.4s", dl: "-0.2s" },
  { x: "41%", s: 3, role: "star", d: "1.1s", dl: "-0.8s" },
  { x: "58%", s: 5, role: "primary", d: "1.6s", dl: "-0.4s" },
  { x: "64%", s: 3, role: "bone", d: "1.3s", dl: "-1.0s" },
  { x: "71%", s: 6, role: "star", d: "1.8s", dl: "-0.5s" },
  { x: "78%", s: 4, role: "primary", d: "1.5s", dl: "-1.2s" },
  { x: "84%", s: 3, role: "bone", d: "1.2s", dl: "-0.1s" },
  { x: "91%", s: 5, role: "accent", d: "1.7s", dl: "-0.7s" },
  { x: "11%", s: 4, role: "star", d: "1.3s", dl: "-0.5s" },
  { x: "25%", s: 3, role: "primary", d: "1.5s", dl: "-1.3s" },
  { x: "49%", s: 4, role: "bone", d: "1.2s", dl: "-0.2s" },
  { x: "68%", s: 4, role: "star", d: "1.4s", dl: "-0.8s" },
  { x: "88%", s: 6, role: "primary", d: "1.9s", dl: "-0.4s" },
  { x: "53%", s: 3, role: "bone", d: "1.6s", dl: "-1.0s" },
];

// --- Styled Components ---

const Overlay = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: ${({ theme }) => theme.bg};
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  cursor: pointer;
`;

const Star = styled.span`
  position: absolute;
  top: 0;
  left: ${({ $x }) => $x};
  width: ${({ $s }) => $s}px;
  height: ${({ $s }) => $s}px;
  border-radius: 50%;
  background: ${({ $c }) => $c};
  opacity: 0.9;
  pointer-events: none;
  animation: ${starFall} ${({ $d }) => $d} linear ${({ $dl }) => $dl} infinite;
`;

const CrossStar = styled.svg`
  position: absolute;
  top: 0;
  left: ${({ $x }) => $x};
  width: ${({ $s }) => $s}px;
  height: ${({ $s }) => $s}px;
  pointer-events: none;
  animation: ${starFall} ${({ $d }) => $d} linear ${({ $dl }) => $dl} infinite;
`;

const RocketStage = styled.div`
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
  animation: ${rocketFlight} ${TOTAL_S} cubic-bezier(0.32, 0.08, 0.24, 1) both;
`;

const RocketInner = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: ${rocketJitter} 120ms ease-in-out infinite;
`;

const FlameGroup = styled.g`
  transform-origin: 100px 195px;
  animation: ${flameFlicker} 140ms ease-in-out infinite;
`;

const SmokeTrail = styled.div`
  width: 96px;
  height: 48vh;
  margin-top: -18px;
  transform-origin: top center;
  animation: ${smokeSway} 280ms ease-in-out infinite;
`;

const CloudLayerBack = styled.div`
  position: absolute;
  inset: -4% -6% -8% -6%;
  z-index: 4;
  pointer-events: none;
  animation: ${cloudBackRise} ${TOTAL_S} cubic-bezier(0.22, 1, 0.36, 1) both;
`;

const CloudLayerFront = styled.div`
  position: absolute;
  inset: -4% -6% -8% -6%;
  z-index: 5;
  pointer-events: none;
  animation: ${cloudFrontRise} ${TOTAL_S} cubic-bezier(0.22, 1, 0.36, 1) both;
`;

const BrandCenter = styled.div`
  position: absolute;
  inset: 0;
  z-index: 6;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  pointer-events: none;
  text-align: center;
  padding: 0 24px;
  animation: ${brandReveal} ${TOTAL_S} cubic-bezier(0.22, 1, 0.36, 1) both;
`;

const BrandSub = styled.span`
  font-family: var(--font-mono);
  font-size: clamp(12px, 1.5vw, 14px);
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.primary};
`;

const BrandName = styled.p`
  font-family: var(--font-display);
  font-size: clamp(36px, 6.4vw, 68px);
  font-weight: 500;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.text_primary};
  line-height: 1.05;
  position: relative;
  margin: 0;
`;

const Sparkle = styled.span`
  position: absolute;
  font-size: 20px;
  color: ${({ $c }) => $c};
  animation: ${sparklePop} ${TOTAL_S} cubic-bezier(0.22, 1, 0.36, 1) both;
`;

const SkipBtn = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 10;
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? "rgba(20, 20, 19, 0.78)"
      : "rgba(255, 255, 255, 0.88)"};
  border: 1px solid ${({ theme }) => theme.border_strong};
  color: ${({ theme }) => theme.text_primary};
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 0 14px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 140ms ease, color 140ms ease, border-color 140ms ease;

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    color: ${({ theme }) => theme.primary};
  }
`;

const IntroLoader = ({ onDone }) => {
  const theme = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const skipBtnRef = useRef(null);
  const lastFocusedRef = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (prefersReducedMotion) return false;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const isDark = theme.mode === "dark";
  const hullColor = isDark ? "#F4F1EA" : "#FFFFFF";
  const hullStroke = isDark ? "none" : "rgba(24, 23, 21, 0.14)";
  const bandColor = isDark ? "#C4B5FD" : "#F59E0B";
  const cloudBackFill = isDark ? "#1C1A24" : "#DCEBF7";
  const cloudFrontFill = isDark ? "#252131" : "#EEF5FC";
  const smokeFill = isDark ? "#2B263B" : "#C9DFF0";
  const portholeBg = isDark ? "#141413" : "#1D1B26";

  const starColorFor = (role) => {
    if (role === "primary") return theme.primary;
    if (role === "accent") return theme.accent;
    if (role === "bone") return isDark ? "#F4F1EA" : "#57534C";
    return theme.star_color;
  };

  useEffect(() => {
    if (!visible || prefersReducedMotion) {
      if (prefersReducedMotion && visible) setVisible(false);
      if (onDone) onDone();
      return undefined;
    }

    const releaseScroll = acquireBodyScrollLock();
    lastFocusedRef.current = document.activeElement;
    skipBtnRef.current?.focus({ preventScroll: true });

    const markSeen = () => {
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // ignore storage restrictions
      }
    };

    const doneTimer = window.setTimeout(() => {
      markSeen();
      setVisible(false);
    }, TOTAL_MS);

    const onKeyDown = (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        skipBtnRef.current?.focus();
      } else if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        markSeen();
        setVisible(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      releaseScroll();
      window.clearTimeout(doneTimer);
      window.removeEventListener("keydown", onKeyDown);
      if (
        lastFocusedRef.current &&
        lastFocusedRef.current !== document.body &&
        typeof lastFocusedRef.current.focus === "function"
      ) {
        lastFocusedRef.current.focus({ preventScroll: true });
      }
      lastFocusedRef.current = null;
    };
  }, [visible, prefersReducedMotion, onDone]);

  const handleSkip = (e) => {
    if (e) e.stopPropagation();
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage restrictions
    }
    setVisible(false);
  };

  return (
    <AnimatePresence
      onExitComplete={() => {
        if (onDone) onDone();
      }}
    >
      {visible && (
        <Overlay
          key="rocket-loader"
          role="dialog"
          aria-modal="true"
          aria-label="Loading portfolio"
          onClick={handleSkip}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
        >
          <SkipBtn
            ref={skipBtnRef}
            type="button"
            onClick={handleSkip}
            aria-label="Skip intro"
          >
            Skip <span aria-hidden="true">×</span>
          </SkipBtn>

          {/* Rushing starry night sky */}
          {STARS.map((st, idx) => {
            const c = starColorFor(st.role);
            return idx % 4 === 0 ? (
              <CrossStar
                key={`cs-${idx}`}
                viewBox="0 0 16 16"
                $x={st.x}
                $s={st.s + 7}
                $d={st.d}
                $dl={st.dl}
                aria-hidden="true"
              >
                <path
                  d="M8 1 L8 15 M1 8 L15 8 M3 3 L13 13 M13 3 L3 13"
                  stroke={c}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </CrossStar>
            ) : (
              <Star
                key={`st-${idx}`}
                $x={st.x}
                $s={st.s}
                $c={c}
                $d={st.d}
                $dl={st.dl}
                aria-hidden="true"
              />
            );
          })}

          {/* Sleek flat vector rocket themed to portfolio obsidian + violet */}
          <RocketStage aria-hidden="true">
            <RocketInner>
              <svg
                width="160"
                height="205"
                viewBox="0 0 200 250"
                fill="none"
              >
                {/* Flickering violet → sky → bone plasma flame */}
                <FlameGroup>
                  <path
                    d="M72 192 C72 222 86 244 100 248 C114 244 128 222 128 192 Z"
                    fill={theme.primary}
                  />
                  <path
                    d="M81 192 C81 214 91 232 100 236 C109 232 119 214 119 192 Z"
                    fill={theme.accent}
                  />
                  <path
                    d="M90 192 C90 206 95 218 100 221 C105 218 110 206 110 192 Z"
                    fill="#F4F1EA"
                  />
                </FlameGroup>

                {/* Curved side fins (portfolio primary violet) */}
                <path
                  d="M62 142 C38 158 26 186 28 214 C46 198 60 190 70 186 Z"
                  fill={theme.primary}
                />
                <path
                  d="M138 142 C162 158 174 186 172 214 C154 198 140 190 130 186 Z"
                  fill={theme.primary}
                />

                {/* Rocket fuselage (warm bone / paper) */}
                <path
                  d="M100 14 C132 48 144 96 142 154 C141 174 134 188 128 194 L72 194 C66 188 59 174 58 154 C56 96 68 48 100 14 Z"
                  fill={hullColor}
                  stroke={hullStroke}
                  strokeWidth="1.5"
                />

                {/* Primary violet nosecone */}
                <path
                  d="M100 14 C122 38 134 62 138 82 L62 82 C66 62 78 38 100 14 Z"
                  fill={theme.primary}
                />

                {/* Minimal cloud emblem on nosecone */}
                <path
                  d="M88 62 H112 A6 6 0 0 0 112 50 A8 8 0 0 0 96 48 A6 6 0 0 0 88 62 Z"
                  stroke="#F4F1EA"
                  strokeWidth="2.4"
                  fill="none"
                  strokeLinejoin="round"
                />

                {/* Accent band */}
                <path
                  d="M62 80 Q100 88 138 80 L140 94 Q100 102 60 94 Z"
                  fill={bandColor}
                />

                {/* Circular porthole window */}
                <circle cx="100" cy="134" r="20" fill={theme.primary} />
                <circle cx="100" cy="134" r="14" fill={portholeBg} />
                <path
                  d="M93 128 A9 9 0 0 1 102 124"
                  stroke="rgba(244,241,234,0.7)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />

                {/* Subtle right-side depth shadow */}
                <path
                  d="M100 14 C132 48 144 96 142 154 C141 174 134 188 128 194 L112 194 C118 186 124 170 124 150 C125 98 117 52 100 14 Z"
                  fill="rgba(20, 20, 19, 0.08)"
                />
              </svg>
              <SmokeTrail>
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 100 320"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M34 0 C22 30 42 54 28 84 C14 114 38 142 22 174 C10 202 36 232 24 270 C18 292 26 310 34 320 L66 320 C76 300 84 278 72 246 C58 214 86 184 72 152 C58 122 86 92 70 60 C56 32 76 16 66 0 Z"
                    fill={smokeFill}
                  />
                </svg>
              </SmokeTrail>
            </RocketInner>
          </RocketStage>

          {/* Back cloud bank matching portfolio theme */}
          <CloudLayerBack aria-hidden="true">
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 1440 900"
              preserveAspectRatio="xMidYMax slice"
              style={{ overflow: "visible" }}
            >
              <g fill={cloudBackFill}>
                <circle cx="90" cy="340" r="230" />
                <circle cx="380" cy="240" r="220" />
                <circle cx="710" cy="270" r="250" />
                <circle cx="1040" cy="220" r="230" />
                <circle cx="1360" cy="320" r="240" />
                <rect x="-100" y="340" width="1640" height="1200" />
              </g>
            </svg>
          </CloudLayerBack>

          {/* Front cloud curtain matching portfolio theme */}
          <CloudLayerFront aria-hidden="true">
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 1440 900"
              preserveAspectRatio="xMidYMax slice"
              style={{ overflow: "visible" }}
            >
              <g fill={cloudFrontFill}>
                <circle cx="80" cy="400" r="220" />
                <circle cx="370" cy="310" r="210" />
                <circle cx="690" cy="340" r="240" />
                <circle cx="1010" cy="290" r="225" />
                <circle cx="1340" cy="380" r="235" />
                <rect x="-100" y="400" width="1640" height="1200" />
              </g>
            </svg>
          </CloudLayerFront>

          {/* Brand wordmark peeking through the cloud reveal */}
          <BrandCenter aria-hidden="true">
            <BrandSub>Launching portfolio</BrandSub>
            <BrandName>
              Balyam Tilak
              <Sparkle style={{ top: -18, left: -28 }} $c={theme.primary}>
                +
              </Sparkle>
              <Sparkle style={{ bottom: -10, right: -30 }} $c={theme.accent}>
                ✦
              </Sparkle>
            </BrandName>
          </BrandCenter>
        </Overlay>
      )}
    </AnimatePresence>
  );
};

export default IntroLoader;
