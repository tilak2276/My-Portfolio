import React from "react";
import styled from "styled-components";
import { motion, useScroll, useSpring } from "framer-motion";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

const Track = styled.div`
  position: fixed;
  top: 64px;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 49;
  pointer-events: none;
  background: transparent;
`;

const Bar = styled(motion.div)`
  height: 100%;
  width: 100%;
  transform-origin: 0% 50%;
  background: ${({ theme }) => theme.primary};
`;

const ScrollProgress = () => {
  const reducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (reducedMotion) return null;

  return (
    <Track aria-hidden="true">
      <Bar style={{ scaleX }} />
    </Track>
  );
};

export default ScrollProgress;
