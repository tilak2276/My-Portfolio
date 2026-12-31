import React, { useCallback, useEffect, useRef, useState } from "react";
import styled, { useTheme } from "styled-components";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ArrowBackRounded,
  ArrowForwardRounded,
  PauseRounded,
  PlayArrowRounded,
  RefreshRounded,
} from "@mui/icons-material";
import CanvasBoundary from "../canvas/CanvasBoundary";
import { useInView } from "../../hooks/useInView";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

const STORAGE_KEY = "portfolio-orbital-best";
const ORBIT_RADIUS = 2.05;
const SPAWN_RADIUS = 5.4;
const HIT_THRESHOLD = 0.24;
const CATCH_MIN = ORBIT_RADIUS - 0.36;
const CATCH_MAX = ORBIT_RADIUS + 0.36;
const MAX_ITEMS = 14;

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
`;

const StatGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const StatChip = styled.div`
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  border: 1px solid
    ${({ theme, $accent }) => ($accent ? theme.primaryBorder : theme.border)};
  background: ${({ theme, $accent }) =>
    $accent ? theme.primarySoft : theme.bg};
  color: ${({ theme, $accent }) =>
    $accent ? theme.primary : theme.text_secondary};

  strong {
    color: ${({ theme, $accent }) =>
      $accent ? theme.primary : theme.text_primary};
    font-weight: 500;
    margin-left: 8px;
  }
`;

const ShieldDots = styled.span`
  display: inline-flex;
  gap: 4px;
  margin-left: 8px;
`;

const ShieldDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ $alive, theme }) =>
    $alive ? theme.primary : theme.border_strong};
  transition: background-color 160ms var(--ease-out);
`;

const ActionBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 36px;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  padding: 0 16px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $primary }) =>
      $primary ? theme.primary : theme.border_strong};
  background: ${({ theme, $primary }) =>
    $primary ? theme.primary : theme.bg};
  color: ${({ theme, $primary }) =>
    $primary ? (theme.mode === "dark" ? "#141413" : "#FFFFFF") : theme.text_primary};
  cursor: pointer;
  transition: opacity 160ms var(--ease-out), border-color 160ms var(--ease-out),
    transform 120ms var(--ease-out);

  &:hover {
    opacity: 0.92;
  }

  &:active {
    transform: scale(0.98);
  }

  @media (pointer: coarse), (max-width: 600px) {
    height: 44px;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Viewport = styled.div`
  position: relative;
  width: 100%;
  height: clamp(288px, 56vw, 400px);
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  overflow: hidden;
  background: ${({ theme }) => theme.bgLight};
  touch-action: none;
  cursor: ${({ $playing }) => ($playing ? "crosshair" : "default")};
`;

const Overlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  text-align: center;
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? "rgba(17, 16, 14, 0.76)"
      : "rgba(246, 242, 234, 0.82)"};
  backdrop-filter: blur(4px);

  @media (max-width: 480px) {
    padding: 16px;
    gap: 8px;
  }
`;

const OverlayMeta = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.primary};
`;

const OverlayTitle = styled.h4`
  font-family: var(--font-display);
  font-size: clamp(24px, 5vw, 32px);
  font-weight: 400;
  line-height: 1.1;
  color: ${({ theme }) => theme.text_primary};
`;

const OverlayDesc = styled.p`
  font-size: 14px;
  line-height: 1.6;
  color: ${({ theme }) => theme.text_secondary};
  max-width: 400px;
`;

const TouchControls = styled.div`
  display: none;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;

  @media (pointer: coarse), (max-width: 720px) {
    display: grid;
  }
`;

const SteerBtn = styled.button`
  height: 44px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 12px;
  cursor: pointer;
  user-select: none;
  touch-action: none;
  transition: background-color 140ms var(--ease-out),
    border-color 140ms var(--ease-out);

  &:active {
    background: ${({ theme }) => theme.primarySoft};
    border-color: ${({ theme }) => theme.primaryBorder};
    color: ${({ theme }) => theme.primary};
  }
`;

const FooterCaption = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 16px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
`;

const LegendGroup = styled.div`
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
`;

const LegendItem = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
`;

const LegendSwatch = styled.span`
  width: 9px;
  height: 9px;
  border-radius: ${({ $diamond }) => ($diamond ? "1px" : "50%")};
  transform: ${({ $diamond }) => ($diamond ? "rotate(45deg)" : "none")};
  background: ${({ $color }) => $color};
  flex-shrink: 0;
`;

const angleDiff = (a, b) => {
  let d = ((a - b + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
};

const OrbitalScene = ({
  playing,
  animateIdle,
  primaryColor,
  positiveColor,
  negativeColor,
  isDark,
  reducedMotion,
  keysRef,
  pointerAngleRef,
  runId,
  onStatsChange,
  onGameOver,
}) => {
  const planetRef = useRef();
  const ringRef = useRef();
  const shipRef = useRef();
  const signalRefs = useRef([]);
  const asteroidRefs = useRef([]);

  const stateRef = useRef({
    angle: Math.PI / 2,
    score: 0,
    combo: 1,
    lives: 3,
    spawnTimer: 0,
    items: [],
  });

  useEffect(() => {
    stateRef.current = {
      angle: Math.PI / 2,
      score: 0,
      combo: 1,
      lives: 3,
      spawnTimer: 0.35,
      items: Array.from({ length: MAX_ITEMS }, () => ({
        active: false,
        kind: "signal",
        angle: 0,
        radius: SPAWN_RADIUS,
        speed: 1.6,
      })),
    };
  }, [runId]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const s = stateRef.current;

    if (animateIdle || playing) {
      if (planetRef.current) {
        planetRef.current.rotation.y += delta * 0.32;
        planetRef.current.rotation.x += delta * 0.06;
      }
      if (ringRef.current) {
        ringRef.current.rotation.z -= delta * 0.1;
      }
    }

    if (playing) {
      const turnSpeed = 3.6;
      if (keysRef.current.left) {
        s.angle += turnSpeed * delta;
        pointerAngleRef.current = null;
      } else if (keysRef.current.right) {
        s.angle -= turnSpeed * delta;
        pointerAngleRef.current = null;
      } else if (pointerAngleRef.current !== null) {
        let diff = pointerAngleRef.current - s.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        s.angle += diff * Math.min(delta * 10, 1);
      }

      s.spawnTimer -= delta;
      if (s.spawnTimer <= 0) {
        const slot = s.items.find((it) => !it.active);
        if (slot) {
          const difficulty = Math.min(s.score / 220, 1);
          const isAsteroid = Math.random() < 0.36 + difficulty * 0.18;
          slot.active = true;
          slot.kind = isAsteroid ? "asteroid" : "signal";
          slot.angle = Math.random() * Math.PI * 2;
          slot.radius = SPAWN_RADIUS;
          slot.speed = (isAsteroid ? 1.55 : 1.35) + difficulty * 1.15;
        }
        s.spawnTimer = Math.max(0.42, 0.92 - s.score * 0.0022);
      }

      let dirty = false;
      let ended = false;

      for (let i = 0; i < s.items.length; i += 1) {
        const it = s.items[i];
        if (!it.active) continue;

        it.radius -= it.speed * delta;

        if (
          it.radius <= CATCH_MAX &&
          it.radius >= CATCH_MIN &&
          angleDiff(it.angle, s.angle) < HIT_THRESHOLD
        ) {
          it.active = false;
          dirty = true;
          if (it.kind === "signal") {
            s.score += 10 * s.combo;
            s.combo = Math.min(4, s.combo + 1);
          } else {
            s.lives -= 1;
            s.combo = 1;
            if (s.lives <= 0) {
              ended = true;
            }
          }
        } else if (it.radius < 0.85) {
          it.active = false;
          if (it.kind === "signal") {
            s.combo = 1;
            dirty = true;
          }
        }
      }

      if (dirty) {
        onStatsChange({ score: s.score, combo: s.combo, lives: s.lives });
      }
      if (ended) {
        onGameOver(s.score);
      }
    } else if (animateIdle) {
      s.angle += delta * 0.38;
    }

    if (shipRef.current) {
      shipRef.current.position.set(
        Math.cos(s.angle) * ORBIT_RADIUS,
        Math.sin(s.angle) * ORBIT_RADIUS,
        0
      );
      shipRef.current.rotation.z = s.angle;
    }

    for (let i = 0; i < MAX_ITEMS; i += 1) {
      const sigMesh = signalRefs.current[i];
      const astMesh = asteroidRefs.current[i];
      const it = s.items[i];
      if (!it || !it.active) {
        if (sigMesh) sigMesh.visible = false;
        if (astMesh) astMesh.visible = false;
        continue;
      }
      const isAsteroid = it.kind === "asteroid";
      const activeMesh = isAsteroid ? astMesh : sigMesh;
      const inactiveMesh = isAsteroid ? sigMesh : astMesh;
      if (inactiveMesh) inactiveMesh.visible = false;
      if (!activeMesh) continue;

      activeMesh.visible = true;
      activeMesh.position.set(
        Math.cos(it.angle) * it.radius,
        Math.sin(it.angle) * it.radius,
        0
      );
      activeMesh.rotation.x += delta * (isAsteroid ? 2.4 : 1.4);
      activeMesh.rotation.y += delta * 1.8;
    }
  });

  const trackColor = isDark ? "#F4F1EA" : "#181715";

  return (
    <group>
      <ambientLight intensity={isDark ? 0.65 : 0.85} />
      <directionalLight position={[4, 5, 6]} intensity={1.25} />
      <pointLight position={[0, 0, 2]} intensity={0.9} color={primaryColor} />

      <group ref={planetRef}>
        <mesh>
          <icosahedronGeometry args={[0.72, 1]} />
          <meshStandardMaterial
            color={isDark ? "#22221F" : "#ECE7DE"}
            roughness={0.62}
            metalness={0.18}
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.74, 1]} />
          <meshBasicMaterial
            color={primaryColor}
            wireframe
            transparent
            opacity={isDark ? 0.45 : 0.36}
          />
        </mesh>
      </group>

      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[1.18, 0.014, 8, 64]} />
        <meshBasicMaterial
          color={primaryColor}
          transparent
          opacity={isDark ? 0.42 : 0.34}
        />
      </mesh>

      <mesh>
        <torusGeometry args={[ORBIT_RADIUS, 0.012, 10, 96]} />
        <meshBasicMaterial
          color={trackColor}
          transparent
          opacity={isDark ? 0.18 : 0.14}
        />
      </mesh>

      <group ref={shipRef}>
        <mesh>
          <octahedronGeometry args={[0.17, 0]} />
          <meshStandardMaterial
            color={primaryColor}
            roughness={0.28}
            metalness={0.45}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.25, 0.014, 8, 24]} />
          <meshBasicMaterial
            color={trackColor}
            transparent
            opacity={0.5}
          />
        </mesh>
      </group>

      {Array.from({ length: MAX_ITEMS }, (_, i) => (
        <React.Fragment key={`orb-item-${i}`}>
          {/* Smooth sphere silhouette for collectible signals */}
          <mesh
            ref={(el) => {
              signalRefs.current[i] = el;
            }}
            visible={false}
          >
            <sphereGeometry args={[0.135, 16, 16]} />
            <meshStandardMaterial
              color={positiveColor}
              emissive={positiveColor}
              emissiveIntensity={0.28}
              roughness={0.32}
            />
          </mesh>
          {/* Angular dodecahedron silhouette for hazard asteroids */}
          <mesh
            ref={(el) => {
              asteroidRefs.current[i] = el;
            }}
            visible={false}
          >
            <dodecahedronGeometry args={[0.175, 0]} />
            <meshStandardMaterial
              color={negativeColor}
              emissive={negativeColor}
              emissiveIntensity={0.22}
              roughness={0.55}
              flatShading
            />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
};

const OrbitalDrift = () => {
  const theme = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const viewportRef = useRef(null);
  const [inViewRef, isInView] = useInView({ rootMargin: "0px", once: false });
  const keysRef = useRef({ left: false, right: false });
  const pointerAngleRef = useRef(null);

  const setViewportRefs = useCallback(
    (node) => {
      viewportRef.current = node;
      inViewRef.current = node;
    },
    [inViewRef]
  );

  const [phase, setPhase] = useState("idle");
  const [runId, setRunId] = useState(0);
  const [contextLost, setContextLost] = useState(false);
  const [stats, setStats] = useState({ score: 0, combo: 1, lives: 3 });
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem(STORAGE_KEY)) || 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if (!isInView && phase === "playing") {
      keysRef.current = { left: false, right: false };
      setPhase("paused");
    }
  }, [isInView, phase]);

  const startGame = useCallback(() => {
    pointerAngleRef.current = null;
    keysRef.current = { left: false, right: false };
    setStats({ score: 0, combo: 1, lives: 3 });
    setRunId((n) => n + 1);
    setPhase("playing");
  }, []);

  const togglePause = useCallback(() => {
    keysRef.current = { left: false, right: false };
    setPhase((prev) =>
      prev === "playing" ? "paused" : prev === "paused" ? "playing" : prev
    );
  }, []);

  const handleStatsChange = useCallback((next) => {
    setStats(next);
  }, []);

  const handleGameOver = useCallback((finalScore) => {
    setPhase("over");
    setBest((prev) => {
      if (finalScore > prev) {
        try {
          localStorage.setItem(STORAGE_KEY, String(finalScore));
        } catch {
          // ignore storage errors
        }
        return finalScore;
      }
      return prev;
    });
  }, []);

  const glCleanupRef = useRef(null);

  const handleCreated = useCallback(({ gl }) => {
    if (glCleanupRef.current) glCleanupRef.current();
    const dom = gl.domElement;
    const onLost = (event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };
    dom.addEventListener("webglcontextlost", onLost, false);
    dom.addEventListener("webglcontextrestored", onRestored, false);
    glCleanupRef.current = () => {
      dom.removeEventListener("webglcontextlost", onLost, false);
      dom.removeEventListener("webglcontextrestored", onRestored, false);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (glCleanupRef.current) {
        glCleanupRef.current();
        glCleanupRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const isTypingOrDialog = () => {
      const el = document.activeElement;
      if (!el) return false;
      const tag = el.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return true;
      if (el.isContentEditable) return true;
      if (document.querySelector('[role="dialog"]')) return true;
      return false;
    };

    const down = (e) => {
      if (phase !== "playing" || !isInView || !e.key || isTypingOrDialog()) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") {
        e.preventDefault();
        keysRef.current.left = true;
      } else if (k === "arrowright" || k === "d") {
        e.preventDefault();
        keysRef.current.right = true;
      }
    };
    const up = (e) => {
      if (!e.key) return;
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") keysRef.current.left = false;
      if (k === "arrowright" || k === "d") keysRef.current.right = false;
    };
    const clearKeys = () => {
      keysRef.current.left = false;
      keysRef.current.right = false;
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clearKeys);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clearKeys);
    };
  }, [phase, isInView]);

  const updatePointerAngle = useCallback(
    (clientX, clientY) => {
      if (phase !== "playing" || !viewportRef.current) return;
      const rect = viewportRef.current.getBoundingClientRect();
      const dx = clientX - (rect.left + rect.width / 2);
      const dy = -(clientY - (rect.top + rect.height / 2));
      if (Math.hypot(dx, dy) > 12) {
        pointerAngleRef.current = Math.atan2(dy, dx);
      }
    },
    [phase]
  );

  const animateIdle = !reducedMotion && isInView && phase === "idle";
  const frameloop =
    isInView && (phase === "playing" || animateIdle) ? "always" : "demand";

  return (
    <Wrap>
      <TopBar>
        <StatGroup>
          <StatChip $accent={phase === "playing"}>
            Score<strong>{stats.score}</strong>
          </StatChip>
          <StatChip>
            Multiplier<strong>×{stats.combo}</strong>
          </StatChip>
          <StatChip>
            Shield
            <ShieldDots aria-label={`${stats.lives} of 3 shields remaining`}>
              {[0, 1, 2].map((i) => (
                <ShieldDot key={i} $alive={i < stats.lives} />
              ))}
            </ShieldDots>
          </StatChip>
          <StatChip>
            Best<strong>{best}</strong>
          </StatChip>
        </StatGroup>

        <ButtonGroup>
          {(phase === "playing" || phase === "paused") && (
            <ActionBtn type="button" onClick={togglePause}>
              {phase === "playing" ? (
                <>
                  <PauseRounded style={{ fontSize: 16 }} /> Pause
                </>
              ) : (
                <>
                  <PlayArrowRounded style={{ fontSize: 16 }} /> Resume
                </>
              )}
            </ActionBtn>
          )}
          <ActionBtn
            type="button"
            $primary={phase === "idle" || phase === "over"}
            onClick={startGame}
          >
            {phase === "playing" || phase === "paused" ? (
              <>
                <RefreshRounded style={{ fontSize: 16 }} /> Restart
              </>
            ) : phase === "over" ? (
              <>
                <RefreshRounded style={{ fontSize: 16 }} /> Launch again
              </>
            ) : (
              <>
                <PlayArrowRounded style={{ fontSize: 16 }} /> Launch orbit
              </>
            )}
          </ActionBtn>
        </ButtonGroup>
      </TopBar>

      <Viewport
        ref={setViewportRefs}
        $playing={phase === "playing"}
        onMouseMove={(e) => updatePointerAngle(e.clientX, e.clientY)}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) updatePointerAngle(t.clientX, t.clientY);
        }}
        aria-label="Orbital drift 3D game viewport"
      >
        <CanvasBoundary
          title="WebGL is unavailable"
          message="Try the Stack circuit tab to play the architecture puzzle"
        >
          <Canvas
            frameloop={frameloop}
            dpr={[1, 2]}
            camera={{ position: [0, 0, 7.2], fov: 44 }}
            gl={{ antialias: true, alpha: true }}
            onCreated={handleCreated}
          >
            <OrbitalScene
              playing={phase === "playing"}
              animateIdle={animateIdle}
              primaryColor={theme.primary}
              positiveColor={theme.positive}
              negativeColor={theme.negative}
              isDark={theme.mode === "dark"}
              reducedMotion={reducedMotion}
              keysRef={keysRef}
              pointerAngleRef={pointerAngleRef}
              runId={runId}
              onStatsChange={handleStatsChange}
              onGameOver={handleGameOver}
            />
          </Canvas>
          {contextLost && (
            <Overlay>
              <OverlayMeta>WebGL paused</OverlayMeta>
              <OverlayTitle>Graphics context lost</OverlayTitle>
              <OverlayDesc>
                Reload the page or switch to the Stack circuit tab
              </OverlayDesc>
            </Overlay>
          )}
        </CanvasBoundary>

        {phase !== "playing" && !contextLost && (
          <Overlay>
            <OverlayMeta>3D orbit simulation</OverlayMeta>
            <OverlayTitle>
              {phase === "idle"
                ? "Orbital drift"
                : phase === "paused"
                ? "Orbit paused"
                : "Shield depleted"}
            </OverlayTitle>
            <OverlayDesc>
              {phase === "idle"
                ? "Catch smooth signal spheres to build your multiplier and dodge angular asteroid shards."
                : phase === "paused"
                ? `Paused at score ${stats.score} · ${stats.lives} of 3 shields left`
                : `Final score ${stats.score} · Personal best ${best}`}
            </OverlayDesc>
            <ActionBtn
              type="button"
              $primary
              onClick={phase === "paused" ? togglePause : startGame}
            >
              <PlayArrowRounded style={{ fontSize: 16 }} />
              {phase === "idle"
                ? "Start orbit"
                : phase === "paused"
                ? "Resume orbit"
                : "Play again"}
            </ActionBtn>
          </Overlay>
        )}
      </Viewport>

      {phase === "playing" && (
        <TouchControls aria-label="Touch steering controls">
          <SteerBtn
            type="button"
            onPointerDown={() => {
              keysRef.current.left = true;
            }}
            onPointerUp={() => {
              keysRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysRef.current.left = false;
            }}
            onPointerCancel={() => {
              keysRef.current.left = false;
            }}
          >
            <ArrowBackRounded style={{ fontSize: 18 }} />
            Counter-clockwise
          </SteerBtn>
          <SteerBtn
            type="button"
            onPointerDown={() => {
              keysRef.current.right = true;
            }}
            onPointerUp={() => {
              keysRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysRef.current.right = false;
            }}
            onPointerCancel={() => {
              keysRef.current.right = false;
            }}
          >
            Clockwise
            <ArrowForwardRounded style={{ fontSize: 18 }} />
          </SteerBtn>
        </TouchControls>
      )}

      <FooterCaption>
        <span>Move pointer, drag on touch, or press ← / → (A / D) to steer</span>
        <LegendGroup>
          <LegendItem>
            <LegendSwatch $color={theme.positive} aria-hidden="true" />
            <span>Signal sphere (+10 × combo)</span>
          </LegendItem>
          <LegendItem>
            <LegendSwatch $color={theme.negative} $diamond aria-hidden="true" />
            <span>Asteroid shard (−1 shield)</span>
          </LegendItem>
        </LegendGroup>
      </FooterCaption>
    </Wrap>
  );
};

export default OrbitalDrift;
