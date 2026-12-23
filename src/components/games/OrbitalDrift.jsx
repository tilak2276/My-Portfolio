import React, { Component, useCallback, useEffect, useRef, useState } from "react";
import styled, { useTheme } from "styled-components";
import { Canvas, useFrame } from "@react-three/fiber";
import { PlayArrowRounded, RefreshRounded } from "@mui/icons-material";

const STORAGE_KEY = "portfolio-orbital-best";
const ORBIT_RADIUS = 2.05;
const SPAWN_RADIUS = 5.4;
const HIT_THRESHOLD = 0.24; // angle radians
const CATCH_MIN = ORBIT_RADIUS - 0.36;
const CATCH_MAX = ORBIT_RADIUS + 0.36;

class GameErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <FallbackBox>
          WebGL is unavailable in this browser. Try the Stack Circuit puzzle tab!
        </FallbackBox>
      );
    }
    return this.props.children;
  }
}

const FallbackBox = styled.div`
  height: 360px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 13px;
  color: ${({ theme }) => theme.text_secondary};
  padding: 20px;
  text-align: center;
`;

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
  gap: 10px;
`;

const StatChip = styled.div`
  font-family: var(--font-mono);
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $accent }) => ($accent ? theme.primaryBorder : theme.border)};
  background: ${({ theme, $accent }) =>
    $accent ? theme.primarySoft : theme.bg};
  color: ${({ theme, $accent }) =>
    $accent ? theme.primary : theme.text_secondary};

  strong {
    color: ${({ theme, $accent }) =>
      $accent ? theme.primary : theme.text_primary};
    margin-left: 6px;
  }

  @media (max-width: 480px) {
    font-size: 11px;
    padding: 5px 9px;
  }
`;

const ShieldDots = styled.span`
  display: inline-flex;
  gap: 5px;
  margin-left: 8px;
  vertical-align: middle;
`;

const ShieldDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ $alive, theme }) =>
    $alive ? theme.primary : theme.border_strong};
  transition: background-color 0.2s ease;
`;

const ActionBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $primary }) =>
      $primary ? theme.primary : theme.border_strong};
  background: ${({ theme, $primary }) =>
    $primary ? theme.primary : theme.bg};
  color: ${({ theme, $primary }) =>
    $primary ? theme.button_text : theme.text_primary};
  cursor: pointer;
  transition: opacity 0.15s ease, transform 0.15s ease;

  &:hover {
    opacity: 0.92;
    transform: translateY(-1px);
  }
`;

const Viewport = styled.div`
  position: relative;
  width: 100%;
  height: clamp(290px, 60vw, 390px);
  border-radius: 14px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  overflow: hidden;
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? "radial-gradient(circle at 50% 50%, rgba(155, 122, 242, 0.16) 0%, #141413 70%)"
      : "radial-gradient(circle at 50% 50%, rgba(99, 56, 204, 0.11) 0%, #F2EFE8 72%)"};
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
      ? "rgba(20, 20, 19, 0.62)"
      : "rgba(251, 249, 245, 0.7)"};
  backdrop-filter: blur(4px);

  @media (max-width: 480px) {
    padding: 16px;
    gap: 10px;
  }
`;

const OverlayMeta = styled.span`
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.primary};
`;

const OverlayTitle = styled.h4`
  font-family: var(--font-display);
  font-size: clamp(24px, 6vw, 30px);
  font-weight: 500;
  color: ${({ theme }) => theme.text_primary};
`;

const OverlayDesc = styled.p`
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.6;
  color: ${({ theme }) => theme.text_secondary};
  max-width: 390px;

  @media (max-width: 480px) {
    font-size: 11.5px;
  }
`;

const FooterCaption = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: ${({ theme }) => theme.text_muted};
`;

const angleDiff = (a, b) => {
  let d = ((a - b + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
};

const MAX_ITEMS = 14;

const OrbitalScene = ({
  playing,
  primaryColor,
  isDark,
  keysRef,
  pointerAngleRef,
  runId,
  onStatsChange,
  onGameOver,
}) => {
  const planetRef = useRef();
  const ringRef = useRef();
  const shipRef = useRef();
  const meshRefs = useRef([]);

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

    if (planetRef.current) {
      planetRef.current.rotation.y += delta * 0.35;
      planetRef.current.rotation.x += delta * 0.08;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.12;
    }

    if (playing) {
      // Smooth keyboard or pointer steering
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

      // Spawn incoming signals (cyan) and asteroids (coral/red)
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
        const minGap = Math.max(0.42, 0.92 - s.score * 0.0022);
        s.spawnTimer = minGap;
      }

      let dirty = false;
      let ended = false;

      for (let i = 0; i < s.items.length; i += 1) {
        const it = s.items[i];
        if (!it.active) continue;

        it.radius -= it.speed * delta;

        // Collision check near the player's orbit ring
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
          // Missed item reaches the planet core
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
    } else {
      // Gentle idle showcase rotation
      s.angle += delta * 0.45;
    }

    // Position the player probe
    if (shipRef.current) {
      shipRef.current.position.set(
        Math.cos(s.angle) * ORBIT_RADIUS,
        Math.sin(s.angle) * ORBIT_RADIUS,
        0
      );
      shipRef.current.rotation.z = s.angle;
    }

    // Sync pooled item meshes
    for (let i = 0; i < MAX_ITEMS; i += 1) {
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      const it = s.items[i];
      if (!it || !it.active) {
        mesh.visible = false;
        continue;
      }
      mesh.visible = true;
      mesh.position.set(
        Math.cos(it.angle) * it.radius,
        Math.sin(it.angle) * it.radius,
        0
      );
      mesh.rotation.x += delta * (it.kind === "asteroid" ? 2.4 : 1.4);
      mesh.rotation.y += delta * 1.8;
      mesh.material.color.set(it.kind === "signal" ? "#38bdf8" : "#f97316");
      mesh.material.emissive.set(it.kind === "signal" ? "#38bdf8" : "#ef4444");
      mesh.scale.setScalar(it.kind === "asteroid" ? 1.15 : 0.9);
    }
  });

  return (
    <group>
      <ambientLight intensity={isDark ? 0.6 : 0.85} />
      <directionalLight position={[4, 5, 6]} intensity={1.3} />
      <pointLight position={[0, 0, 2]} intensity={1.1} color={primaryColor} />

      {/* Central Stylized Planet Core */}
      <group ref={planetRef}>
        <mesh>
          <icosahedronGeometry args={[0.72, 1]} />
          <meshStandardMaterial
            color={isDark ? "#231e36" : "#ded7f2"}
            roughness={0.55}
            metalness={0.25}
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.74, 1]} />
          <meshBasicMaterial
            color={primaryColor}
            wireframe
            transparent
            opacity={isDark ? 0.48 : 0.38}
          />
        </mesh>
      </group>

      {/* Outer decorative orbital halo */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[1.18, 0.015, 8, 64]} />
        <meshBasicMaterial
          color={primaryColor}
          transparent
          opacity={isDark ? 0.45 : 0.35}
        />
      </mesh>

      {/* Player's active orbit track */}
      <mesh>
        <torusGeometry args={[ORBIT_RADIUS, 0.012, 10, 96]} />
        <meshBasicMaterial
          color={isDark ? "#f4f1ea" : "#181715"}
          transparent
          opacity={isDark ? 0.22 : 0.16}
        />
      </mesh>

      {/* Player Orbit Probe */}
      <group ref={shipRef}>
        <mesh rotation={[0, 0, 0]}>
          <octahedronGeometry args={[0.17, 0]} />
          <meshStandardMaterial
            color={primaryColor}
            emissive={primaryColor}
            emissiveIntensity={isDark ? 1.1 : 0.55}
            roughness={0.2}
            metalness={0.4}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.25, 0.016, 8, 24]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} />
        </mesh>
      </group>

      {/* Pooled incoming signals & asteroids */}
      {Array.from({ length: MAX_ITEMS }, (_, i) => (
        <mesh
          key={`orb-item-${i}`}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          visible={false}
        >
          <octahedronGeometry args={[0.15, 0]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={0.85}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
};

const OrbitalDrift = () => {
  const theme = useTheme();
  const viewportRef = useRef(null);
  const keysRef = useRef({ left: false, right: false });
  const pointerAngleRef = useRef(null);

  const [phase, setPhase] = useState("idle"); // idle | playing | over
  const [runId, setRunId] = useState(0);
  const [stats, setStats] = useState({ score: 0, combo: 1, lives: 3 });
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem(STORAGE_KEY)) || 0;
    } catch {
      return 0;
    }
  });

  const startGame = () => {
    pointerAngleRef.current = null;
    setStats({ score: 0, combo: 1, lives: 3 });
    setRunId((n) => n + 1);
    setPhase("playing");
  };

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

  useEffect(() => {
    const down = (e) => {
      if (phase !== "playing") return;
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
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") keysRef.current.left = false;
      if (k === "arrowright" || k === "d") keysRef.current.right = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [phase]);

  const updatePointerAngle = (clientX, clientY) => {
    if (phase !== "playing" || !viewportRef.current) return;
    const rect = viewportRef.current.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = -(clientY - (rect.top + rect.height / 2));
    if (Math.hypot(dx, dy) > 12) {
      pointerAngleRef.current = Math.atan2(dy, dx);
    }
  };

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
            <ShieldDots>
              {[0, 1, 2].map((i) => (
                <ShieldDot key={i} $alive={i < stats.lives} />
              ))}
            </ShieldDots>
          </StatChip>
          <StatChip>
            Best<strong>{best}</strong>
          </StatChip>
        </StatGroup>

        <ActionBtn
          type="button"
          $primary={phase !== "playing"}
          onClick={startGame}
        >
          {phase === "playing" ? (
            <>
              <RefreshRounded style={{ fontSize: 15 }} /> Restart
            </>
          ) : phase === "over" ? (
            <>
              <RefreshRounded style={{ fontSize: 15 }} /> Launch Again
            </>
          ) : (
            <>
              <PlayArrowRounded style={{ fontSize: 16 }} /> Launch Orbit
            </>
          )}
        </ActionBtn>
      </TopBar>

      <Viewport
        ref={viewportRef}
        $playing={phase === "playing"}
        onMouseMove={(e) => updatePointerAngle(e.clientX, e.clientY)}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) updatePointerAngle(t.clientX, t.clientY);
        }}
      >
        <GameErrorBoundary>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0, 7.2], fov: 44 }}
            gl={{ antialias: true, alpha: true }}
          >
            <OrbitalScene
              playing={phase === "playing"}
              primaryColor={theme.primary}
              isDark={theme.mode === "dark"}
              keysRef={keysRef}
              pointerAngleRef={pointerAngleRef}
              runId={runId}
              onStatsChange={handleStatsChange}
              onGameOver={handleGameOver}
            />
          </Canvas>
        </GameErrorBoundary>

        {phase !== "playing" && (
          <Overlay>
            <OverlayMeta>3D Orbit Simulation</OverlayMeta>
            <OverlayTitle>
              {phase === "idle" ? "Orbital Drift" : "Shield Depleted"}
            </OverlayTitle>
            <OverlayDesc>
              {phase === "idle"
                ? "Intercept incoming cyan signal nodes to build your multiplier. Dodge orange asteroid shards."
                : `Final score: ${stats.score} · Personal best: ${best}`}
            </OverlayDesc>
            <ActionBtn type="button" $primary onClick={startGame}>
              <PlayArrowRounded style={{ fontSize: 16 }} />
              {phase === "idle" ? "Start Mission" : "Play Again"}
            </ActionBtn>
          </Overlay>
        )}
      </Viewport>

      <FooterCaption>
        <span>Move mouse, drag on touch, or press ← / → (A / D) to steer</span>
        <span>Cyan = Signal (+10×combo) · Orange = Asteroid (-1 shield)</span>
      </FooterCaption>
    </Wrap>
  );
};

export default OrbitalDrift;
