import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import styled from "styled-components";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../utils/motion";

const Pill = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  z-index: 80;
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.primaryBorder};
  background: ${({ theme }) =>
    theme.mode === "dark"
      ? "rgba(20, 20, 19, 0.88)"
      : "rgba(251, 249, 245, 0.92)"};
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: ${({ theme }) => theme.shadow};
  color: ${({ theme }) => theme.text_primary};
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  will-change: transform, opacity;
`;

const Dot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${({ theme }) => theme.primary};
  flex-shrink: 0;
`;

const OFFSET_X = 16;
const OFFSET_Y = 18;

const CursorLabel = () => {
  const reducedMotion = usePrefersReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  const [label, setLabel] = useState("");

  const rawX = useMotionValue(-200);
  const rawY = useMotionValue(-200);
  const x = useSpring(rawX, { stiffness: 460, damping: 34, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 460, damping: 34, mass: 0.4 });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    if (mq.addEventListener) {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  useEffect(() => {
    if (!finePointer || reducedMotion) {
      setLabel("");
      return undefined;
    }

    let current = "";
    const setIfChanged = (next) => {
      if (next !== current) {
        current = next;
        setLabel(next);
      }
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === "touch") {
        setIfChanged("");
        return;
      }

      const maxX = Math.max(12, window.innerWidth - 160);
      const maxY = Math.max(12, window.innerHeight - 40);
      const targetX = Math.min(maxX, e.clientX + OFFSET_X);
      const targetY = Math.min(maxY, e.clientY + OFFSET_Y);

      if (!current) {
        x.jump(targetX);
        y.jump(targetY);
      }
      rawX.set(targetX);
      rawY.set(targetY);

      const el =
        e.target && typeof e.target.closest === "function"
          ? e.target.closest("[data-cursor]")
          : null;
      const nextLabel = el ? (el.getAttribute("data-cursor") || "").trim() : "";
      setIfChanged(nextLabel);
    };

    const clearLabel = () => setIfChanged("");

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", clearLabel, { passive: true });
    window.addEventListener("scroll", clearLabel, { passive: true });
    window.addEventListener("blur", clearLabel);
    document.documentElement.addEventListener("pointerleave", clearLabel);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", clearLabel);
      window.removeEventListener("scroll", clearLabel);
      window.removeEventListener("blur", clearLabel);
      document.documentElement.removeEventListener("pointerleave", clearLabel);
    };
  }, [finePointer, reducedMotion, rawX, rawY, x, y]);

  if (!finePointer || reducedMotion) return null;

  return (
    <AnimatePresence>
      {label && (
        <Pill
          key="cursor-label"
          aria-hidden="true"
          style={{ x, y }}
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.16, ease: EASE_OUT }}
        >
          <Dot />
          <span>{label}</span>
        </Pill>
      )}
    </AnimatePresence>
  );
};

export default CursorLabel;
