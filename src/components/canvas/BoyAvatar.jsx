import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "styled-components";
import CanvasBoundary, { CanvasOverlayFallback } from "./CanvasBoundary";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { useInView } from "../../hooks/useInView";

const COLORS = {
  skin: "#e8b48c",
  skinDark: "#d49a70",
  hair: "#151517",
  hairHighlight: "#1E1E22",
  eye: "#16141f",
  hoodie: "#6f42d8",
  hoodieDark: "#512ca8",
  shirt: "#ece8f5",
  string: "#f5f3fa",
  headphoneBand: "#262335",
  headphoneAccent: "#9b6dff",
  pants: "#23263a",
  blush: "#e88b84",
  glowCyan: "#38bdf8",
  glowPink: "#f272c8",
};

// Builds a tapered, slightly flattened sculpted hair ribbon along a 3D curve
export function createHairLockGeometry(points, maxRadius = 0.13, flatY = 0.62, segments = 24, radial = 12) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
  );
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Plump root tapering cleanly to a sculpted pointed tip
    const profile =
      t < 0.18
        ? 0.65 + (t / 0.18) * 0.35
        : Math.pow(Math.max(0, 1 - (t - 0.18) / 0.82), 0.82);
    const r = Math.max(0.004, maxRadius * profile);

    for (let j = 0; j <= radial; j += 1) {
      const u = j / radial;
      const theta = u * Math.PI * 2;
      const cos = Math.cos(theta) * r;
      const sin = Math.sin(theta) * r * flatY;

      positions.push(
        p.x + N.x * cos + B.x * sin,
        p.y + N.y * cos + B.y * sin,
        p.z + N.z * cos + B.z * sin
      );
      uvs.push(u, t);
    }
  }

  const row = radial + 1;
  for (let i = 0; i < segments; i += 1) {
    for (let j = 0; j < radial; j += 1) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const HAIR_LOCKS = [
  // Tall swept central crest (sweeping up & slightly to viewer's left)
  {
    points: [[0.18, 0.42, -0.32], [0.1, 0.72, -0.04], [-0.04, 0.86, 0.22], [-0.24, 0.76, 0.4]],
    radius: 0.21,
    flat: 0.72,
    shade: "base",
  },
  {
    points: [[-0.08, 0.44, -0.26], [-0.14, 0.78, -0.02], [-0.26, 0.8, 0.26], [-0.42, 0.62, 0.38]],
    radius: 0.175,
    flat: 0.68,
    shade: "hi",
  },
  {
    points: [[0.3, 0.38, -0.22], [0.24, 0.68, 0.04], [0.06, 0.78, 0.32], [-0.12, 0.66, 0.48]],
    radius: 0.16,
    flat: 0.68,
    shade: "hi",
  },
  // Secondary crown volume layering
  {
    points: [[0.06, 0.56, -0.1], [0.28, 0.72, 0.08], [0.46, 0.58, 0.24], [0.56, 0.42, 0.32]],
    radius: 0.145,
    flat: 0.66,
    shade: "base",
  },
  {
    points: [[-0.18, 0.54, -0.18], [-0.36, 0.66, 0.04], [-0.52, 0.5, 0.22], [-0.62, 0.36, 0.24]],
    radius: 0.14,
    flat: 0.65,
    shade: "base",
  },
  // Parted front bangs (inverted-V forehead gap like reference photo)
  {
    points: [[0.04, 0.66, 0.26], [-0.16, 0.54, 0.46], [-0.34, 0.38, 0.54], [-0.42, 0.26, 0.48]],
    radius: 0.125,
    flat: 0.64,
    shade: "hi",
  },
  {
    points: [[-0.22, 0.56, 0.32], [-0.42, 0.44, 0.46], [-0.54, 0.28, 0.44], [-0.58, 0.14, 0.36]],
    radius: 0.11,
    flat: 0.62,
    shade: "base",
  },
  // Right comma swoop framing right brow
  {
    points: [[0.14, 0.64, 0.28], [0.24, 0.5, 0.5], [0.2, 0.34, 0.56], [0.1, 0.26, 0.54]],
    radius: 0.115,
    flat: 0.62,
    shade: "hi",
  },
  {
    points: [[0.28, 0.56, 0.28], [0.44, 0.44, 0.44], [0.54, 0.26, 0.42], [0.56, 0.12, 0.32]],
    radius: 0.11,
    flat: 0.62,
    shade: "base",
  },
  // Feathered side spikes flaring gently above ears
  {
    points: [[-0.42, 0.38, -0.06], [-0.62, 0.4, -0.02], [-0.76, 0.36, 0.08], [-0.82, 0.3, 0.14]],
    radius: 0.1,
    flat: 0.58,
    shade: "base",
  },
  {
    points: [[-0.46, 0.26, -0.14], [-0.66, 0.22, -0.16], [-0.78, 0.16, -0.12]],
    radius: 0.085,
    flat: 0.56,
    shade: "hi",
  },
  {
    points: [[0.42, 0.38, -0.06], [0.62, 0.4, -0.02], [0.74, 0.35, 0.06], [0.8, 0.28, 0.1]],
    radius: 0.095,
    flat: 0.58,
    shade: "base",
  },
  // Back crown & flared nape tips
  {
    points: [[0, 0.52, -0.26], [0, 0.24, -0.6], [-0.04, -0.08, -0.64], [-0.08, -0.34, -0.56]],
    radius: 0.22,
    flat: 0.68,
    shade: "base",
  },
  {
    points: [[-0.24, 0.34, -0.38], [-0.42, 0.04, -0.54], [-0.48, -0.24, -0.5], [-0.58, -0.34, -0.44]],
    radius: 0.135,
    flat: 0.62,
    shade: "base",
  },
  {
    points: [[0.24, 0.34, -0.38], [0.42, 0.04, -0.54], [0.48, -0.24, -0.5], [0.56, -0.34, -0.44]],
    radius: 0.135,
    flat: 0.62,
    shade: "base",
  },
];

const SculptedHair = () => {
  const geometries = useMemo(
    () =>
      HAIR_LOCKS.map((lock) =>
        createHairLockGeometry(lock.points, lock.radius, lock.flat)
      ),
    []
  );

  useEffect(() => {
    return () => {
      geometries.forEach((g) => g.dispose());
    };
  }, [geometries]);

  return (
    <group>
      {/* Smooth base skull hair cap */}
      <mesh position={[0, 0.13, -0.06]} scale={[1.05, 0.99, 1.04]}>
        <sphereGeometry
          args={[0.62, 40, 32, 0, Math.PI * 2, 0, Math.PI * 0.6]}
        />
        <meshStandardMaterial color={C_HAIR_BASE} roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.0, -0.22]} scale={[0.98, 0.92, 0.86]}>
        <sphereGeometry args={[0.56, 32, 28]} />
        <meshStandardMaterial color={C_HAIR_BASE} roughness={0.7} />
      </mesh>

      {/* Sculpted curved hair locks matching uploaded reference */}
      {geometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial
            color={HAIR_LOCKS[idx].shade === "hi" ? C_HAIR_HI : C_HAIR_BASE}
            roughness={HAIR_LOCKS[idx].shade === "hi" ? 0.6 : 0.68}
            metalness={0.04}
          />
        </mesh>
      ))}
    </group>
  );
};

const C_HAIR_BASE = COLORS.hair;
const C_HAIR_HI = COLORS.hairHighlight;

const BoyModel = ({ reducedMotion, isDark }) => {
  const hoodieColor = isDark ? COLORS.hoodie : "#0284c7";
  const hoodieDarkColor = isDark ? COLORS.hoodieDark : "#0369a1";
  const accentRingColor = isDark ? COLORS.headphoneAccent : "#38bdf8";
  const bodyGroupRef = useRef();
  const headRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const waveArmRef = useRef();
  const orbitGroupRef = useRef();
  const blinkTimer = useRef(0);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const scrollRatio =
      typeof window !== "undefined"
        ? THREE.MathUtils.clamp(window.scrollY / 900, 0, 1)
        : 0;

    // Subtle pointer lean & scroll-reactive turn for the character body
    if (bodyGroupRef.current) {
      const targetBodyY =
        THREE.MathUtils.clamp(state.pointer.x * 0.16, -0.16, 0.16) +
        scrollRatio * 0.32;
      const targetBodyX =
        THREE.MathUtils.clamp(-state.pointer.y * 0.08, -0.08, 0.08) +
        scrollRatio * 0.12;
      const targetPosY = -0.55 - scrollRatio * 0.14;
      const damp = Math.min(delta * 3.2, 1);

      bodyGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        bodyGroupRef.current.rotation.y,
        targetBodyY,
        damp
      );
      bodyGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        bodyGroupRef.current.rotation.x,
        targetBodyX,
        damp
      );
      bodyGroupRef.current.position.y = THREE.MathUtils.lerp(
        bodyGroupRef.current.position.y,
        targetPosY,
        damp
      );
    }

    // Subtle pointer tracking for the head
    if (headRef.current) {
      const targetY = THREE.MathUtils.clamp(state.pointer.x * 0.45, -0.45, 0.45);
      const targetX = THREE.MathUtils.clamp(
        -state.pointer.y * 0.25,
        -0.22,
        0.22
      );
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        targetY,
        Math.min(delta * 4, 1)
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetX,
        Math.min(delta * 4, 1)
      );
    }

    // Friendly waving motion
    if (waveArmRef.current) {
      waveArmRef.current.rotation.z = -0.35 + Math.sin(t * 4.2) * 0.28;
    }

    // Slow floating orbs around the character
    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.y = t * 0.45;
    }

    // Natural periodic eye blink
    blinkTimer.current += delta;
    const cycle = blinkTimer.current % 3.8;
    let eyeScaleY = 1;
    if (cycle > 3.55 && cycle < 3.68) {
      eyeScaleY = 0.1;
    } else if (cycle >= 3.68 && cycle < 3.76) {
      eyeScaleY = 1;
    }
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(
        leftEyeRef.current.scale.y,
        eyeScaleY,
        Math.min(delta * 25, 1)
      );
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(
        rightEyeRef.current.scale.y,
        eyeScaleY,
        Math.min(delta * 25, 1)
      );
    }
  });

  return (
    <group ref={bodyGroupRef} position={[0, -0.55, 0]}>
      <Float
        speed={reducedMotion ? 0 : 2}
        rotationIntensity={reducedMotion ? 0 : 0.08}
        floatIntensity={reducedMotion ? 0 : 0.35}
      >
        {/* Torso / Hoodie */}
        <group position={[0, 0.05, 0]}>
          <RoundedBox args={[1.18, 1.25, 0.72]} radius={0.28} smoothness={6}>
            <meshStandardMaterial
              color={hoodieColor}
              roughness={0.62}
              metalness={0.05}
            />
          </RoundedBox>

          {/* Hood resting behind the neck */}
          <mesh position={[0, 0.52, -0.22]} rotation={[0.35, 0, 0]}>
            <torusGeometry args={[0.38, 0.14, 16, 32]} />
            <meshStandardMaterial color={hoodieDarkColor} roughness={0.68} />
          </mesh>

          {/* Inner collar / shirt triangle */}
          <mesh position={[0, 0.52, 0.25]} rotation={[0.2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.1, 0.24, 20]} />
            <meshStandardMaterial color={COLORS.shirt} roughness={0.7} />
          </mesh>

          {/* Hoodie drawstrings */}
          <mesh position={[-0.14, 0.28, 0.37]}>
            <capsuleGeometry args={[0.02, 0.26, 6, 10]} />
            <meshStandardMaterial color={COLORS.string} roughness={0.5} />
          </mesh>
          <mesh position={[0.14, 0.28, 0.37]}>
            <capsuleGeometry args={[0.02, 0.26, 6, 10]} />
            <meshStandardMaterial color={COLORS.string} roughness={0.5} />
          </mesh>

          {/* Kangaroo pocket */}
          <RoundedBox
            args={[0.72, 0.32, 0.12]}
            radius={0.08}
            smoothness={4}
            position={[0, -0.24, 0.33]}
          >
            <meshStandardMaterial color={hoodieDarkColor} roughness={0.7} />
          </RoundedBox>

          {/* Neck */}
          <mesh position={[0, 0.72, 0]}>
            <cylinderGeometry args={[0.18, 0.21, 0.28, 24]} />
            <meshStandardMaterial color={COLORS.skinDark} roughness={0.55} />
          </mesh>

          {/* Left Arm (resting slightly down and outward) */}
          <group position={[-0.66, 0.36, 0]} rotation={[0.08, 0, -0.22]}>
            <mesh position={[0, -0.34, 0]}>
              <capsuleGeometry args={[0.17, 0.56, 10, 16]} />
              <meshStandardMaterial color={hoodieColor} roughness={0.62} />
            </mesh>
            {/* Cuff */}
            <mesh position={[0, -0.66, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.1, 16]} />
              <meshStandardMaterial color={hoodieDarkColor} roughness={0.7} />
            </mesh>
            {/* Hand */}
            <mesh position={[0, -0.8, 0.02]}>
              <sphereGeometry args={[0.145, 20, 20]} />
              <meshStandardMaterial color={COLORS.skin} roughness={0.5} />
            </mesh>
          </group>

          {/* Right Arm (raised waving) */}
          <group position={[0.66, 0.36, 0]}>
            <group rotation={[0, 0, 0.85]}>
              <mesh position={[0, -0.21, 0]}>
                <capsuleGeometry args={[0.165, 0.34, 10, 16]} />
                <meshStandardMaterial color={hoodieColor} roughness={0.62} />
              </mesh>
            </group>
            {/* Forearm pivoted precisely at elbow end of upper arm */}
            <group
              ref={waveArmRef}
              position={[0.31, -0.27, 0.04]}
              rotation={[0, 0, -0.35]}
            >
              <mesh position={[0, 0.28, 0]}>
                <capsuleGeometry args={[0.155, 0.42, 10, 16]} />
                <meshStandardMaterial color={hoodieColor} roughness={0.62} />
              </mesh>
              {/* Cuff */}
              <mesh position={[0, 0.53, 0]}>
                <cylinderGeometry args={[0.135, 0.135, 0.1, 16]} />
                <meshStandardMaterial
                  color={hoodieDarkColor}
                  roughness={0.7}
                />
              </mesh>
              {/* Waving Hand */}
              <group position={[0, 0.7, 0]}>
                <mesh scale={[1, 1.12, 0.72]}>
                  <sphereGeometry args={[0.145, 20, 20]} />
                  <meshStandardMaterial color={COLORS.skin} roughness={0.5} />
                </mesh>
                {/* Thumb */}
                <mesh position={[-0.14, -0.02, 0.02]} rotation={[0, 0, 0.6]}>
                  <capsuleGeometry args={[0.04, 0.09, 6, 8]} />
                  <meshStandardMaterial color={COLORS.skin} roughness={0.5} />
                </mesh>
              </group>
            </group>
          </group>

          {/* Lower waist hint */}
          <RoundedBox
            args={[1.02, 0.4, 0.64]}
            radius={0.18}
            smoothness={4}
            position={[0, -0.68, 0]}
          >
            <meshStandardMaterial color={COLORS.pants} roughness={0.75} />
          </RoundedBox>
        </group>

        {/* Head Assembly */}
        <group ref={headRef} position={[0, 1.38, 0]}>
          {/* Head sphere */}
          <mesh scale={[1, 1.04, 0.96]}>
            <sphereGeometry args={[0.62, 36, 36]} />
            <meshStandardMaterial color={COLORS.skin} roughness={0.5} />
          </mesh>

          {/* Ears */}
          <mesh position={[-0.6, -0.02, -0.02]}>
            <sphereGeometry args={[0.125, 20, 20]} />
            <meshStandardMaterial color={COLORS.skin} roughness={0.55} />
          </mesh>
          <mesh position={[0.6, -0.02, -0.02]}>
            <sphereGeometry args={[0.125, 20, 20]} />
            <meshStandardMaterial color={COLORS.skin} roughness={0.55} />
          </mesh>

          <SculptedHair />

          {/* Left Eye */}
          <group ref={leftEyeRef} position={[-0.21, 0.04, 0.53]}>
            <mesh scale={[1, 1.08, 0.5]}>
              <sphereGeometry args={[0.1, 20, 20]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.005, 0.035]}>
              <sphereGeometry args={[0.068, 16, 16]} />
              <meshStandardMaterial color={COLORS.eye} roughness={0.12} />
            </mesh>
            <mesh position={[0.025, 0.028, 0.088]}>
              <sphereGeometry args={[0.02, 12, 12]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>

          {/* Right Eye */}
          <group ref={rightEyeRef} position={[0.21, 0.04, 0.53]}>
            <mesh scale={[1, 1.08, 0.5]}>
              <sphereGeometry args={[0.1, 20, 20]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.005, 0.035]}>
              <sphereGeometry args={[0.068, 16, 16]} />
              <meshStandardMaterial color={COLORS.eye} roughness={0.12} />
            </mesh>
            <mesh position={[0.025, 0.028, 0.088]}>
              <sphereGeometry args={[0.02, 12, 12]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>

          {/* Eyebrows */}
          <mesh
            position={[-0.21, 0.22, 0.54]}
            rotation={[0, 0, Math.PI / 2 - 0.12]}
          >
            <capsuleGeometry args={[0.026, 0.12, 6, 10]} />
            <meshStandardMaterial color={COLORS.hair} roughness={0.7} />
          </mesh>
          <mesh
            position={[0.21, 0.22, 0.54]}
            rotation={[0, 0, Math.PI / 2 + 0.12]}
          >
            <capsuleGeometry args={[0.026, 0.12, 6, 10]} />
            <meshStandardMaterial color={COLORS.hair} roughness={0.7} />
          </mesh>

          {/* Soft Cheek Blush */}
          <mesh position={[-0.36, -0.1, 0.45]} scale={[1.2, 0.7, 0.4]}>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshStandardMaterial
              color={COLORS.blush}
              roughness={0.8}
              transparent
              opacity={0.4}
            />
          </mesh>
          <mesh position={[0.36, -0.1, 0.45]} scale={[1.2, 0.7, 0.4]}>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshStandardMaterial
              color={COLORS.blush}
              roughness={0.8}
              transparent
              opacity={0.4}
            />
          </mesh>

          {/* Nose */}
          <mesh position={[0, -0.05, 0.6]} scale={[0.9, 1, 0.85]}>
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshStandardMaterial color={COLORS.skinDark} roughness={0.5} />
          </mesh>

          {/* Friendly Smile */}
          <mesh position={[0, -0.19, 0.55]} rotation={[0.15, 0, Math.PI]}>
            <torusGeometry args={[0.11, 0.022, 12, 24, Math.PI]} />
            <meshStandardMaterial color="#8c3b3b" roughness={0.5} />
          </mesh>

          {/* Headphones */}
          <group>
            {/* Headband */}
            <mesh position={[0, 0.06, -0.02]}>
              <torusGeometry args={[0.72, 0.055, 14, 48, Math.PI]} />
              <meshStandardMaterial
                color={COLORS.headphoneBand}
                roughness={0.4}
                metalness={0.35}
              />
            </mesh>
            {/* Left Earcup */}
            <group position={[-0.72, 0.0, -0.02]} rotation={[0, 0, Math.PI / 2]}>
              <mesh>
                <cylinderGeometry args={[0.2, 0.2, 0.14, 24]} />
                <meshStandardMaterial
                  color={COLORS.headphoneBand}
                  roughness={0.35}
                  metalness={0.4}
                />
              </mesh>
              <mesh position={[0, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.13, 0.022, 12, 24]} />
                <meshStandardMaterial
                  color={accentRingColor}
                  emissive={accentRingColor}
                  emissiveIntensity={0.8}
                />
              </mesh>
            </group>
            {/* Right Earcup */}
            <group position={[0.72, 0.0, -0.02]} rotation={[0, 0, Math.PI / 2]}>
              <mesh>
                <cylinderGeometry args={[0.2, 0.2, 0.14, 24]} />
                <meshStandardMaterial
                  color={COLORS.headphoneBand}
                  roughness={0.35}
                  metalness={0.4}
                />
              </mesh>
              <mesh position={[0, -0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.13, 0.022, 12, 24]} />
                <meshStandardMaterial
                  color={accentRingColor}
                  emissive={accentRingColor}
                  emissiveIntensity={0.8}
                />
              </mesh>
            </group>
          </group>
        </group>
      </Float>

      {/* Subtle orbiting neon particles */}
      <group ref={orbitGroupRef} position={[0, 0.75, 0]}>
        <mesh position={[1.45, 0.25, 0]}>
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial
            color={COLORS.glowCyan}
            emissive={COLORS.glowCyan}
            emissiveIntensity={1.2}
          />
        </mesh>
        <mesh position={[-1.38, 0.6, 0.45]}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshStandardMaterial
            color={COLORS.glowPink}
            emissive={COLORS.glowPink}
            emissiveIntensity={1.2}
          />
        </mesh>
        <mesh position={[0.25, -0.35, -1.35]}>
          <octahedronGeometry args={[0.08, 0]} />
          <meshStandardMaterial
            color={COLORS.headphoneAccent}
            emissive={COLORS.headphoneAccent}
            emissiveIntensity={1.2}
          />
        </mesh>
      </group>

      {/* Glowing base ring */}
      <mesh position={[0, -1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.92, 0.025, 16, 64]} />
        <meshStandardMaterial
          color={accentRingColor}
          emissive={accentRingColor}
          emissiveIntensity={isDark ? 1.3 : 0.85}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
};

const BoyAvatarCanvas = () => {
  const theme = useTheme();
  const isDark = theme.mode === "dark";
  const reducedMotion = usePrefersReducedMotion();
  const [wrapRef, isVisible] = useInView({ rootMargin: "120px 0px", once: false });
  const [contextLost, setContextLost] = useState(false);
  const cleanupRef = useRef(null);
  const shouldAnimate = !reducedMotion && isVisible;

  const handleCreated = useCallback(({ gl }) => {
    if (cleanupRef.current) cleanupRef.current();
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
    cleanupRef.current = () => {
      dom.removeEventListener("webglcontextlost", onLost, false);
      dom.removeEventListener("webglcontextrestored", onRestored, false);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  }, []);

  return (
    <CanvasBoundary
      title="3D avatar unavailable"
      message="Interactive avatar requires WebGL support"
    >
      <div ref={wrapRef} style={{ position: "relative", width: "100%", height: "100%" }}>
        <Canvas
          frameloop={shouldAnimate ? "always" : "demand"}
          dpr={[1, 2]}
          camera={{ position: [0, 0.42, 6.25], fov: 36 }}
          gl={{ antialias: true, alpha: true }}
          onCreated={handleCreated}
          style={{ width: "100%", height: "100%", cursor: "grab" }}
          aria-label="Interactive 3D waving character avatar"
          role="img"
        >
          <ambientLight intensity={0.75} />
          <hemisphereLight
            args={isDark ? ["#e8e0ff", "#251c45", 0.65] : ["#e0f2fe", "#dbeafe", 0.8]}
          />
          <directionalLight position={[4, 6, 5]} intensity={1.35} color="#ffffff" />
          <directionalLight
            position={[-4, 2, -3]}
            intensity={0.75}
            color={isDark ? "#a78bfa" : "#7dd3fc"}
          />
          <pointLight
            position={[0, -1, 2]}
            intensity={0.6}
            color={isDark ? "#854CE6" : "#38bdf8"}
          />
          <Suspense fallback={null}>
            <BoyModel reducedMotion={!shouldAnimate} isDark={isDark} />
          </Suspense>
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI / 1.75}
            enableDamping
            dampingFactor={0.08}
          />
        </Canvas>
        {contextLost && (
          <CanvasOverlayFallback
            title="3D avatar paused"
            message="WebGL context was lost. It will restore automatically or on reload."
          />
        )}
      </div>
    </CanvasBoundary>
  );
};

export default BoyAvatarCanvas;
