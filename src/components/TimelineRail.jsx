import React, { useRef } from "react";
import styled from "styled-components";
import { motion, useScroll, useSpring } from "framer-motion";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

const RailWrap = styled.div`
  position: relative;
  padding-left: 28px;

  @media (max-width: 600px) {
    padding-left: 20px;
  }
`;

const BaseTrack = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 6px;
  width: 2px;
  background: ${({ theme }) => theme.border_strong};
  border-radius: 2px;
  pointer-events: none;

  @media (max-width: 600px) {
    left: 4px;
  }
`;

const ActiveTrack = styled(motion.div)`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 6px;
  width: 2px;
  background: ${({ theme }) => theme.primary};
  border-radius: 2px;
  transform-origin: top center;
  pointer-events: none;
  will-change: transform;

  @media (max-width: 600px) {
    left: 4px;
  }
`;

const ItemWrap = styled.div`
  position: relative;
`;

const NodeDot = styled(motion.span)`
  position: absolute;
  top: 40px;
  left: -26px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${({ theme }) => theme.bg};
  border: 2px solid ${({ theme }) => theme.primary};
  box-shadow: 0 0 0 3px ${({ theme }) => theme.bg};
  pointer-events: none;
  z-index: 1;

  @media (max-width: 600px) {
    left: -20px;
    top: 32px;
    width: 9px;
    height: 9px;
  }
`;

const TimelineRail = ({ children }) => {
  const containerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 78%", "end 62%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const items = React.Children.toArray(children);

  return (
    <RailWrap ref={containerRef}>
      <BaseTrack aria-hidden="true" />
      <ActiveTrack
        aria-hidden="true"
        style={{
          scaleY: reducedMotion ? 1 : smoothProgress,
        }}
      />

      {items.map((child, idx) => (
        <ItemWrap key={child.key ?? `timeline-item-${idx}`}>
          <NodeDot
            aria-hidden="true"
            initial={reducedMotion ? false : { scale: 0.4, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.32, delay: idx * 0.05 }}
          />
          {child}
        </ItemWrap>
      ))}
    </RailWrap>
  );
};

export default TimelineRail;
