import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { useTheme } from "styled-components";
import * as THREE from "three";
import CanvasBoundary, { CanvasOverlayFallback } from "./CanvasBoundary";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

const MODEL_PATH = `${process.env.PUBLIC_URL}/planet/scene.gltf`;

const EarthModel = ({ accentColor, isDark, animate }) => {
  const earth = useGLTF(MODEL_PATH);
  const groupRef = useRef();
  const ringRef = useRef();

  useFrame((state, delta) => {
    if (!animate || !groupRef.current) return;
    const maxScroll =
      typeof document !== "undefined"
        ? Math.max(
            document.documentElement.scrollHeight - window.innerHeight,
            1
          )
        : 1;
    const scrollProgress =
      typeof window !== "undefined"
        ? THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1)
        : 0;

    const damp = Math.min(delta * 2.5, 1);
    const targetRotX =
      THREE.MathUtils.clamp(-state.pointer.y * 0.14, -0.14, 0.14) +
      (scrollProgress - 0.5) * 0.22;
    const targetRotZ = THREE.MathUtils.clamp(
      -state.pointer.x * 0.08,
      -0.08,
      0.08
    );

    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      damp
    );
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      targetRotZ,
      damp
    );

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.16;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={earth.scene} scale={2.55} position-y={0} rotation-y={0} />
      <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.22, 0]}>
        <torusGeometry args={[3.05, 0.014, 12, 96]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={isDark ? 0.36 : 0.42}
        />
      </mesh>
    </group>
  );
};

const EarthCanvas = ({ paused = false }) => {
  const theme = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [contextLost, setContextLost] = useState(false);
  const cleanupRef = useRef(null);

  const shouldAutoRotate = !paused && !prefersReducedMotion;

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
      title="3D globe unavailable"
      message="Interactive globe requires WebGL support"
    >
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        <Canvas
          frameloop={shouldAutoRotate ? "always" : "demand"}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
          camera={{
            fov: 45,
            near: 0.1,
            far: 100,
            position: [-4.4, 2.8, 6.2],
          }}
          onCreated={handleCreated}
          aria-label="Interactive 3D stylized planet globe"
          role="img"
        >
          <Suspense fallback={null}>
            <OrbitControls
              autoRotate={shouldAutoRotate}
              autoRotateSpeed={0.9}
              enableZoom={false}
              enablePan={false}
              maxPolarAngle={Math.PI / 2}
              minPolarAngle={Math.PI / 2.6}
            />
            <EarthModel
              accentColor={theme.primary}
              isDark={theme.mode === "dark"}
              animate={shouldAutoRotate}
            />
          </Suspense>
        </Canvas>
        {contextLost && (
          <CanvasOverlayFallback
            title="3D globe paused"
            message="WebGL context was lost. It will restore automatically or on reload."
          />
        )}
      </div>
    </CanvasBoundary>
  );
};

export default EarthCanvas;
