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
  opacity: ${({ theme }) => (theme.mode === "dark" ? 0.78 : 0.94)};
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

    const isDark = theme.mode === "dark";
    const starColor = theme.star_color;
    const headColor = "#F4F1EA";
    const tailRgb = "155, 122, 242";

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

    // Dark-mode (Outer Space) entities
    let particles = [];
    let shootingStars = [];
    let nextMeteorIn = 0.35;

    // Light-mode (Bright Daylight Sky) entities
    let clouds = [];
    let motes = [];
    let flyers = []; // paper airplanes & distant birds
    let windLines = [];
    let nextFlyerIn = 0.8;

    const countForViewport = (w, h) =>
      Math.max(110, Math.min(260, Math.round((w * h) / 6800)));

    const seedSpace = () => {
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

    const seedDaylight = () => {
      const cloudCount = Math.max(6, Math.min(10, Math.round(width / 170)));
      clouds = Array.from({ length: cloudCount }, (_, idx) => {
        const scale = 0.72 + Math.random() * 0.78;
        const speed = (10 + Math.random() * 14) * scale;
        return {
          x: (idx / cloudCount) * (width + 320) - 160 + Math.random() * 90,
          y: 44 + Math.random() * Math.max(height * 0.72, 220),
          scale,
          speed,
          alpha: 0.42 + Math.random() * 0.34,
          depth: 0.04 + Math.random() * 0.09,
          puffs: [
            { dx: -44, dy: 8, r: 28 },
            { dx: -16, dy: -6, r: 36 },
            { dx: 18, dy: -2, r: 32 },
            { dx: 48, dy: 10, r: 24 },
          ],
        };
      });

      const moteCount = Math.max(26, Math.min(54, Math.round((width * height) / 28000)));
      motes = Array.from({ length: moteCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.6 + Math.random() * 2.8,
        vx: 6 + Math.random() * 10,
        vy: -(4 + Math.random() * 9),
        alpha: 0.22 + Math.random() * 0.36,
        phase: Math.random() * Math.PI * 2,
      }));

      windLines = Array.from({ length: 24 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        len: 70 + Math.random() * 130,
        speedMul: 0.75 + Math.random() * 0.65,
      }));
    };

    const spawnShootingStar = () => {
      const angle = (Math.PI / 180) * (24 + Math.random() * 18);
      const speed = 520 + Math.random() * 340;
      const fromTop = Math.random() > 0.35;
      shootingStars.push({
        x: fromTop ? Math.random() * width * 0.85 : -40,
        y: fromTop ? -20 : Math.random() * height * 0.45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 110 + Math.random() * 110,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.55,
        width: 1.1 + Math.random() * 0.8,
      });
    };

    const spawnFlyer = () => {
      const isPlane = Math.random() > 0.45;
      const startY = 80 + Math.random() * Math.max(height * 0.58, 180);
      const speed = isPlane ? 95 + Math.random() * 55 : 68 + Math.random() * 36;
      const slope = isPlane ? -(0.12 + Math.random() * 0.14) : -(0.04 + Math.random() * 0.08);
      flyers.push({
        kind: isPlane ? "plane" : "bird",
        x: -60,
        y: startY,
        vx: speed,
        vy: speed * slope,
        scale: isPlane ? 0.8 + Math.random() * 0.35 : 0.75 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        trail: [],
      });
    };

    let lastSeedWidth = 0;
    let lastSeedHeight = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const needsSeed =
        (isDark ? particles.length === 0 : clouds.length === 0) ||
        nextWidth !== lastSeedWidth ||
        Math.abs(nextHeight - lastSeedHeight) > 120;

      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (needsSeed) {
        if (isDark) seedSpace();
        else seedDaylight();
        lastSeedWidth = nextWidth;
        lastSeedHeight = nextHeight;
      }
    };

    const drawSpaceFrame = (step, dt, curScrollY) => {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const warpLineRgb = "214, 224, 255";

      if (warpIntensity > 0.04 && !reducedMotion) {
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
          `rgba(120, 148, 255, ${(0.06 * warpIntensity).toFixed(3)})`
        );
        ctx.globalAlpha = 1;
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.fillStyle = starColor;
      ctx.lineCap = "round";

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
        const drawY = (((p.y - scrollShift) % height) + height) % height;
        const twinkle = reducedMotion
          ? 1
          : 0.7 + Math.sin(p.twinklePhase) * 0.3;

        if (warpIntensity > 0.03 && !reducedMotion) {
          const rx = p.x - cx;
          const ry = drawY - cy;
          const dist = Math.hypot(rx, ry) || 1;
          const streakLen =
            (8 + (dist / Math.max(width, height)) * 72 + p.r * 12) *
            warpIntensity;
          ctx.globalAlpha = Math.min(0.85, p.alpha * twinkle + warpIntensity * 0.24);
          ctx.strokeStyle = `rgb(${warpLineRgb})`;
          ctx.lineWidth = Math.max(0.75, p.r * (0.7 + warpIntensity * 0.3));
          ctx.beginPath();
          ctx.moveTo(p.x, drawY);
          ctx.lineTo(p.x + (rx / dist) * streakLen, drawY + (ry / dist) * streakLen);
          ctx.stroke();
        } else {
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.beginPath();
          ctx.arc(p.x, drawY, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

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
          grad.addColorStop(0, `rgba(${tailRgb}, ${0.9 * fade})`);
          grad.addColorStop(0.35, `rgba(${tailRgb}, ${0.42 * fade})`);
          grad.addColorStop(1, `rgba(${tailRgb}, 0)`);

          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = s.width;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.globalAlpha = fade * 0.95;
          ctx.fillStyle = headColor;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.width * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const drawDaylightFrame = (step, dt, curScrollY) => {
      // Soft daylight sky-blue wash fading gently into warm paper
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, "rgba(182, 222, 248, 0.42)");
      skyGrad.addColorStop(0.45, "rgba(218, 236, 250, 0.16)");
      skyGrad.addColorStop(1, "rgba(251, 249, 245, 0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle warm sun halo near top-right corner
      const sunX = width * 0.84;
      const sunY = height * 0.16;
      const sunR = Math.min(width, height) * 0.34;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, sunR);
      sunGrad.addColorStop(0, "rgba(255, 242, 198, 0.45)");
      sunGrad.addColorStop(0.45, "rgba(255, 236, 185, 0.14)");
      sunGrad.addColorStop(1, "rgba(255, 236, 185, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, width, height);

      // Drifting wispy clouds with scroll parallax
      for (let i = 0; i < clouds.length; i += 1) {
        const c = clouds[i];
        if (step && !reducedMotion) {
          c.x += (c.speed + warpIntensity * 120) * dt;
          if (c.x - 120 * c.scale > width) {
            c.x = -140 * c.scale;
            c.y = 44 + Math.random() * Math.max(height * 0.72, 220);
          }
        }
        const scrollOffset = reducedMotion ? 0 : (curScrollY * c.depth) % (height * 0.65);
        const cy = c.y - scrollOffset * 0.35;

        ctx.save();
        ctx.translate(c.x, cy);
        ctx.scale(c.scale, c.scale);

        // Pale blue-slate underside shadow puff
        ctx.globalAlpha = c.alpha * 0.42;
        ctx.fillStyle = "#b8d2e6";
        ctx.beginPath();
        for (let j = 0; j < c.puffs.length; j += 1) {
          const pf = c.puffs[j];
          ctx.moveTo(pf.dx + pf.r, pf.dy + 6);
          ctx.arc(pf.dx, pf.dy + 6, pf.r * 0.96, 0, Math.PI * 2);
        }
        ctx.fill();

        // Crisp soft white cloud top
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        for (let j = 0; j < c.puffs.length; j += 1) {
          const pf = c.puffs[j];
          ctx.moveTo(pf.dx + pf.r, pf.dy);
          ctx.arc(pf.dx, pf.dy, pf.r, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }

      // Warm sunlit floating motes (soft golden-white, never harsh gray dust)
      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        if (step && !reducedMotion) {
          m.x += (m.vx + warpIntensity * 180) * dt;
          m.y += m.vy * dt;
          m.phase += dt * 1.4;
          if (m.x > width + 10) m.x = -10;
          if (m.y < -10) {
            m.y = height + 10;
            m.x = Math.random() * width;
          }
        }
        const glow = reducedMotion ? 1 : 0.72 + Math.sin(m.phase) * 0.28;
        ctx.globalAlpha = m.alpha * glow;
        ctx.fillStyle = "#f5d487";
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gliding paper airplanes & distant birds (daylight replacement for meteors)
      if (step && !reducedMotion) {
        nextFlyerIn -= dt;
        if (nextFlyerIn <= 0 && flyers.length < 2) {
          spawnFlyer();
          nextFlyerIn = 3.2 + Math.random() * 3.8;
        }

        for (let i = flyers.length - 1; i >= 0; i -= 1) {
          const f = flyers[i];
          f.x += f.vx * dt;
          f.y += f.vy * dt + Math.sin(f.phase) * 6 * dt;
          f.phase += dt * (f.kind === "bird" ? 7.5 : 2.2);

          if (f.kind === "plane") {
            f.trail.push({ x: f.x, y: f.y });
            if (f.trail.length > 26) f.trail.shift();
          }

          if (f.x > width + 120 || f.y < -80) {
            flyers.splice(i, 1);
            continue;
          }

          if (f.kind === "plane") {
            // Delicate dashed contrail
            if (f.trail.length > 2) {
              ctx.save();
              ctx.globalAlpha = 0.28;
              ctx.strokeStyle = "#0284c7";
              ctx.lineWidth = 1.2;
              ctx.setLineDash([4, 6]);
              ctx.beginPath();
              ctx.moveTo(f.trail[0].x, f.trail[0].y);
              for (let k = 1; k < f.trail.length; k += 1) {
                ctx.lineTo(f.trail[k].x, f.trail[k].y);
              }
              ctx.stroke();
              ctx.restore();
            }

            // Minimal folded paper airplane
            const ang = Math.atan2(f.vy, f.vx);
            ctx.save();
            ctx.translate(f.x, f.y);
            ctx.rotate(ang);
            ctx.scale(f.scale, f.scale);
            ctx.globalAlpha = 0.65;
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = "rgba(2, 132, 199, 0.45)";
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(14, 0);
            ctx.lineTo(-10, -7);
            ctx.lineTo(-6, 1);
            ctx.lineTo(-10, 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(14, 0);
            ctx.lineTo(-6, 1);
            ctx.stroke();
            ctx.restore();
          } else {
            // Graceful minimal flapping bird silhouette
            const flap = Math.sin(f.phase) * 5;
            ctx.save();
            ctx.translate(f.x, f.y);
            ctx.scale(f.scale, f.scale);
            ctx.globalAlpha = 0.34;
            ctx.strokeStyle = "#475569";
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(-10, flap);
            ctx.quadraticCurveTo(-5, -5 - flap * 0.4, 0, 0);
            ctx.quadraticCurveTo(5, -5 - flap * 0.4, 10, flap);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Subtle breeze/wind ribbons sweeping across on fast scroll or plane/satellite jump
      if (warpIntensity > 0.04 && !reducedMotion) {
        ctx.lineCap = "round";
        for (let i = 0; i < windLines.length; i += 1) {
          const w = windLines[i];
          if (step) {
            w.x += (180 + 520 * warpIntensity) * w.speedMul * dt;
            if (w.x - w.len > width) {
              w.x = -w.len - Math.random() * 140;
              w.y = Math.random() * height;
            }
          }
          const len = w.len * (0.5 + warpIntensity * 0.55);
          const grad = ctx.createLinearGradient(w.x - len, w.y, w.x, w.y);
          grad.addColorStop(0, "rgba(2, 132, 199, 0)");
          grad.addColorStop(0.55, `rgba(2, 132, 199, ${(0.13 * warpIntensity).toFixed(3)})`);
          grad.addColorStop(1, `rgba(255, 255, 255, ${(0.32 * warpIntensity).toFixed(3)})`);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(w.x - len, w.y + len * 0.06);
          ctx.lineTo(w.x, w.y);
          ctx.stroke();
        }
      }
    };

    const drawFrame = (step, dt, now = performance.now()) => {
      ctx.clearRect(0, 0, width, height);

      const curScrollY = window.scrollY || 0;
      const scrollDelta = Math.abs(curScrollY - lastScrollY);
      lastScrollY = curScrollY;

      const scrollSpeed = step && dt > 0 ? scrollDelta / dt : 0;
      const scrollTarget = reducedMotion
        ? 0
        : Math.min(Math.max((scrollSpeed - 420) / 2800, 0), 0.45);
      const manualTarget =
        !reducedMotion && now < manualWarpUntil ? manualWarpStrength : 0;
      const targetWarp = Math.max(scrollTarget, manualTarget);

      if (targetWarp > warpIntensity) {
        warpIntensity += (targetWarp - warpIntensity) * Math.min(dt * 7, 1);
      } else {
        warpIntensity += (targetWarp - warpIntensity) * Math.min(dt * 3.5, 1);
        if (warpIntensity < 0.004) warpIntensity = 0;
      }

      if (isDark) {
        drawSpaceFrame(step, dt, curScrollY);
      } else {
        drawDaylightFrame(step, dt, curScrollY);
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
