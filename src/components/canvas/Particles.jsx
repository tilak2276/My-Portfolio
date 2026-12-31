import React, { useEffect, useRef } from "react";
import styled, { useTheme } from "styled-components";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

const CanvasLayer = styled.canvas`
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  opacity: ${({ theme }) => (theme.mode === "dark" ? 0.78 : 0.48)};
  transition: opacity 260ms var(--ease-out);
`;

const Particles = () => {
  const canvasRef = useRef(null);
  const theme = useTheme();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let rafId = null;
    let lastTime = performance.now();
    let lastScrollY = window.scrollY || 0;
    let warpIntensity = 0;
    let manualWarpUntil = 0;
    let manualWarpStrength = 0;
    let isHidden = document.hidden;
    const pointer = { x: -9999, y: -9999, active: false };

    const countForViewport = (w, h) =>
      Math.max(110, Math.min(260, Math.round((w * h) / 6800)));

    let particles = [];
    let shootingStars = [];
    let nextMeteorIn = 0.35;

    const seedParticles = () => {
      const count = countForViewport(width, height);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.5 + 0.5,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -(Math.random() * 0.24 + 0.06),
        alpha: Math.random() * 0.58 + 0.26,
        twinkleSpeed: Math.random() * 0.02 + 0.006,
        twinklePhase: Math.random() * Math.PI * 2,
      }));
    };

    const spawnShootingStar = () => {
      const angle = (Math.PI / 180) * (24 + Math.random() * 18); // gentle diagonal
      const speed = 520 + Math.random() * 340;
      const fromTop = Math.random() > 0.35;
      const startX = fromTop
        ? Math.random() * width * 0.85
        : -40;
      const startY = fromTop
        ? -20
        : Math.random() * height * 0.45;

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 110 + Math.random() * 110,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.55,
        width: 1.1 + Math.random() * 0.8,
      });
    };

    let lastSeedWidth = 0;
    let lastSeedHeight = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const shouldReseed =
        particles.length === 0 ||
        nextWidth !== lastSeedWidth ||
        Math.abs(nextHeight - lastSeedHeight) > 120;

      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (shouldReseed) {
        seedParticles();
        lastSeedWidth = nextWidth;
        lastSeedHeight = nextHeight;
      }
    };

    const starColor = theme.star_color;
    const isDark = theme.mode === "dark";
    const headColor = isDark ? "#F4F1EA" : "#6338CC";
    const tailRgb = isDark ? "155, 122, 242" : "99, 56, 204";

    const drawFrame = (step, dt, now = performance.now()) => {
      ctx.clearRect(0, 0, width, height);

      const curScrollY = window.scrollY || 0;
      const scrollDelta = Math.abs(curScrollY - lastScrollY);
      lastScrollY = curScrollY;

      const scrollSpeed = step && dt > 0 ? scrollDelta / dt : 0; // px/sec
      const scrollTarget = reducedMotion
        ? 0
        : Math.min(Math.max((scrollSpeed - 180) / 1800, 0), 1);
      const manualTarget =
        !reducedMotion && now < manualWarpUntil ? manualWarpStrength : 0;
      const targetWarp = Math.max(scrollTarget, manualTarget);

      if (targetWarp > warpIntensity) {
        warpIntensity += (targetWarp - warpIntensity) * Math.min(dt * 12, 1);
      } else {
        warpIntensity += (targetWarp - warpIntensity) * Math.min(dt * 3.5, 1);
        if (warpIntensity < 0.004) warpIntensity = 0;
      }

      const cx = width * 0.5;
      const cy = height * 0.5;
      const warpLineRgb = isDark ? "214, 224, 255" : "99, 56, 204";

      // Subtle radial speed-burst vignette during warp flight
      if (warpIntensity > 0.03 && !reducedMotion) {
        const vig = ctx.createRadialGradient(
          cx,
          cy,
          Math.min(width, height) * 0.14,
          cx,
          cy,
          Math.max(width, height) * 0.72
        );
        vig.addColorStop(0, "rgba(155, 122, 242, 0)");
        vig.addColorStop(
          1,
          isDark
            ? `rgba(120, 148, 255, ${(0.12 * warpIntensity).toFixed(3)})`
            : `rgba(99, 56, 204, ${(0.07 * warpIntensity).toFixed(3)})`
        );
        ctx.globalAlpha = 1;
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.fillStyle = starColor;
      ctx.lineCap = "round";

      // Ambient drifting particles (+ radial warp streaks during fast scroll / launch)
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (step) {
          p.x += p.vx;
          p.y += p.vy;
          p.twinklePhase += p.twinkleSpeed;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            const maxDist = 115;
            if (distSq < maxDist * maxDist && distSq > 1) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / maxDist) * 0.35;
              p.x += (dx / dist) * force;
              p.y += (dy / dist) * force;
            }
          }

          if (p.y < -4) {
            p.y = height + 4;
            p.x = Math.random() * width;
          }
          if (p.x < -4) p.x = width + 4;
          else if (p.x > width + 4) p.x = -4;
        }

        const scrollShift = reducedMotion
          ? 0
          : curScrollY * (0.04 + p.r * 0.04);
        const drawY = ((p.y - scrollShift) % height + height) % height;

        const twinkle = reducedMotion
          ? 1
          : 0.7 + Math.sin(p.twinklePhase) * 0.3;

        if (warpIntensity > 0.025 && !reducedMotion) {
          const rx = p.x - cx;
          const ry = drawY - cy;
          const dist = Math.hypot(rx, ry) || 1;
          const streakLen =
            (14 + (dist / Math.max(width, height)) * 145 + p.r * 24) *
            warpIntensity;
          const tailX = p.x + (rx / dist) * streakLen;
          const tailY = drawY + (ry / dist) * streakLen;

          ctx.globalAlpha = Math.min(1, p.alpha * twinkle + warpIntensity * 0.52);
          ctx.strokeStyle = `rgb(${warpLineRgb})`;
          ctx.lineWidth = Math.max(0.9, p.r * (0.8 + warpIntensity * 0.6));
          ctx.beginPath();
          ctx.moveTo(p.x, drawY);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        } else {
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.beginPath();
          ctx.arc(p.x, drawY, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Shooting stars (disabled under reduced motion)
      if (step && !reducedMotion) {
        nextMeteorIn -= dt;
        if (nextMeteorIn <= 0 && shootingStars.length < 6) {
          spawnShootingStar();
          nextMeteorIn = 0.45 + Math.random() * 0.9;
        }

        for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
          const s = shootingStars[i];
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.life += dt;

          const progress = s.life / s.maxLife;
          if (progress >= 1 || s.x > width + 180 || s.y > height + 180) {
            shootingStars.splice(i, 1);
            continue;
          }

          const fade = Math.sin(progress * Math.PI);
          const mag = Math.hypot(s.vx, s.vy);
          const tailX = s.x - (s.vx / mag) * s.length;
          const tailY = s.y - (s.vy / mag) * s.length;

          const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
          grad.addColorStop(0, `rgba(${tailRgb}, ${(isDark ? 0.9 : 0.6) * fade})`);
          grad.addColorStop(0.35, `rgba(${tailRgb}, ${(isDark ? 0.42 : 0.25) * fade})`);
          grad.addColorStop(1, `rgba(${tailRgb}, 0)`);

          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = s.width;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          // Crisp head spark
          ctx.globalAlpha = fade * (isDark ? 0.95 : 0.7);
          ctx.fillStyle = headColor;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.width * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
    };

    const tick = (now) => {
      if (isHidden) {
        rafId = null;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      drawFrame(true, dt, now);
      rafId = window.requestAnimationFrame(tick);
    };

    const onWarpEvent = (e) => {
      if (reducedMotion) return;
      const strength = Math.min(Math.max(e.detail?.strength ?? 1, 0.2), 1.4);
      const duration = Math.min(Math.max(e.detail?.duration ?? 900, 200), 2500);
      manualWarpStrength = strength;
      manualWarpUntil = performance.now() + duration;
      if (!isHidden && rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      if (!isHidden && !reducedMotion && rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    drawFrame(false, 0);

    window.addEventListener("resize", resize);
    if (!reducedMotion) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerleave", onLeave);
      window.addEventListener("portfolio:warp", onWarpEvent);
      document.addEventListener("visibilitychange", onVisibility);
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("portfolio:warp", onWarpEvent);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [theme.star_color, theme.mode, reducedMotion]);

  return <CanvasLayer ref={canvasRef} aria-hidden="true" />;
};

export default React.memo(Particles);
