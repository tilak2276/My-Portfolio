import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_";

const ScrambleText = ({ text, className, duration = 480, replayOnHover = true }) => {
  const reducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(text);
  const frameRef = useRef(null);
  const mountedRef = useRef(false);

  const runScramble = useCallback(() => {
    if (reducedMotion || typeof window === "undefined") {
      setDisplay(text);
      return;
    }

    if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    const start = performance.now();
    const len = text.length;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const revealed = Math.floor(progress * len);

      let next = "";
      for (let i = 0; i < len; i += 1) {
        const ch = text[i];
        if (i < revealed || ch === " " || ch === "&" || ch === "/") {
          next += ch;
        } else {
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      setDisplay(next);
      if (progress < 1) {
        frameRef.current = window.requestAnimationFrame(tick);
      } else {
        setDisplay(text);
        frameRef.current = null;
      }
    };

    frameRef.current = window.requestAnimationFrame(tick);
  }, [duration, reducedMotion, text]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      runScramble();
    } else {
      setDisplay(text);
    }
    return () => {
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [runScramble, text]);

  return (
    <span
      className={className}
      onMouseEnter={replayOnHover ? runScramble : undefined}
      style={{ position: "relative", display: "inline-block" }}
    >
      <span aria-hidden="true">{display}</span>
      <span
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: "hidden",
          clip: "rect(0, 0, 0, 0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        {text}
      </span>
    </span>
  );
};

export default ScrambleText;
