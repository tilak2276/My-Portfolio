import React, { Component, Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

class AvatarErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

const COLORS = {
  skin: "#e8b48c",
  skinDark: "#d49a70",
  hair: "#211c28",
  hairHighlight: "#2f283a",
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

const BoyModel = () => {
  const headRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const waveArmRef = useRef();
  const orbitGroupRef = useRef();
  const blinkTimer = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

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
    <group position={[0, -0.55, 0]}>
      <Float speed={2} rotationIntensity={0.08} floatIntensity={0.35}>
        {/* Torso / Hoodie */}
        <group position={[0, 0.05, 0]}>
          <RoundedBox args={[1.18, 1.25, 0.72]} radius={0.28} smoothness={6}>
            <meshStandardMaterial
              color={COLORS.hoodie}
              roughness={0.62}
              metalness={0.05}
            />
          </RoundedBox>

          {/* Hood resting behind the neck */}
          <mesh position={[0, 0.52, -0.22]} rotation={[0.35, 0, 0]}>
            <torusGeometry args={[0.38, 0.14, 16, 32]} />
            <meshStandardMaterial color={COLORS.hoodieDark} roughness={0.68} />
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
            <meshStandardMaterial color={COLORS.hoodieDark} roughness={0.7} />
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
              <meshStandardMaterial color={COLORS.hoodie} roughness={0.62} />
            </mesh>
            {/* Cuff */}
            <mesh position={[0, -0.66, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.1, 16]} />
              <meshStandardMaterial color={COLORS.hoodieDark} roughness={0.7} />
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
                <meshStandardMaterial color={COLORS.hoodie} roughness={0.62} />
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
                <meshStandardMaterial color={COLORS.hoodie} roughness={0.62} />
              </mesh>
              {/* Cuff */}
              <mesh position={[0, 0.53, 0]}>
                <cylinderGeometry args={[0.135, 0.135, 0.1, 16]} />
                <meshStandardMaterial
                  color={COLORS.hoodieDark}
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

          {/* Hair Cap (covers top & back smoothly in 360°) */}
          <mesh position={[0, 0.14, -0.08]} scale={[1.06, 0.98, 1.05]}>
            <sphereGeometry
              args={[0.62, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.62]}
            />
            <meshStandardMaterial color={COLORS.hair} roughness={0.72} />
          </mesh>
          {/* Back hair volume */}
          <mesh position={[0, 0.02, -0.26]} scale={[0.98, 0.95, 0.85]}>
            <sphereGeometry args={[0.56, 24, 24]} />
            <meshStandardMaterial color={COLORS.hair} roughness={0.75} />
          </mesh>
          {/* Sculpted wavy front hair tufts */}
          <mesh
            position={[-0.22, 0.56, 0.24]}
            rotation={[0.45, -0.2, 0.35]}
            scale={[1.25, 0.72, 0.9]}
          >
            <sphereGeometry args={[0.24, 20, 20]} />
            <meshStandardMaterial
              color={COLORS.hairHighlight}
              roughness={0.68}
            />
          </mesh>
          <mesh
            position={[0.08, 0.62, 0.26]}
            rotation={[0.35, 0.1, -0.15]}
            scale={[1.35, 0.76, 0.95]}
          >
            <sphereGeometry args={[0.25, 20, 20]} />
            <meshStandardMaterial color={COLORS.hair} roughness={0.68} />
          </mesh>
          <mesh
            position={[0.34, 0.48, 0.22]}
            rotation={[0.4, 0.3, -0.5]}
            scale={[1.05, 0.68, 0.85]}
          >
            <sphereGeometry args={[0.21, 20, 20]} />
            <meshStandardMaterial
              color={COLORS.hairHighlight}
              roughness={0.68}
            />
          </mesh>
          <mesh
            position={[-0.45, 0.36, 0.18]}
            rotation={[0.25, -0.4, 0.55]}
            scale={[0.85, 0.75, 0.75]}
          >
            <sphereGeometry args={[0.19, 16, 16]} />
            <meshStandardMaterial color={COLORS.hair} roughness={0.72} />
          </mesh>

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
                  color={COLORS.headphoneAccent}
                  emissive={COLORS.headphoneAccent}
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
                  color={COLORS.headphoneAccent}
                  emissive={COLORS.headphoneAccent}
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
          color={COLORS.headphoneAccent}
          emissive={COLORS.headphoneAccent}
          emissiveIntensity={1.3}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
};

const BoyAvatarCanvas = () => {
  return (
    <AvatarErrorBoundary>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.35, 6.0], fov: 36 }}
        gl={{ antialias: true, alpha: true }}
        style={{ width: "100%", height: "100%", cursor: "grab" }}
      >
        <ambientLight intensity={0.75} />
        <hemisphereLight args={["#e8e0ff", "#251c45", 0.65]} />
        <directionalLight position={[4, 6, 5]} intensity={1.35} color="#ffffff" />
        <directionalLight
          position={[-4, 2, -3]}
          intensity={0.75}
          color="#a78bfa"
        />
        <pointLight position={[0, -1, 2]} intensity={0.6} color="#854CE6" />
        <Suspense fallback={null}>
          <BoyModel />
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
    </AvatarErrorBoundary>
  );
};

export default BoyAvatarCanvas;
