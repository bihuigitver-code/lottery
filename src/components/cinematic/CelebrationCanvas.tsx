"use client";

import { useEffect, useRef } from "react";
import type { PublicResultState } from "@/lib/utils";

interface CelebrationCanvasProps {
  mode: PublicResultState;
  active: boolean;
  reducedMotion?: boolean;
  className?: string;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

interface CoinParticle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  rot: number;
  rotSpeed: number;
  size: number;
  alpha: number;
}

interface StarParticle {
  x: number;
  y: number;
  phase: number;
  speed: number;
  size: number;
  alpha: number;
}

interface OrbitalParticle {
  angle: number;
  radiusX: number;
  radiusY: number;
  speed: number;
  size: number;
  alpha: number;
  isQuestion: boolean;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  alpha: number;
  active: boolean;
}

export function CelebrationCanvas({
  mode,
  active,
  reducedMotion = false,
  className = "",
}: CelebrationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let isMobile = false;
    const startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || window.innerWidth;
      height = rect.height || 520;
      isMobile = width < 640;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    // State pools
    const fireworks: FireworkParticle[] = [];
    const coins: CoinParticle[] = [];
    const stars: StarParticle[] = [];
    const orbitals: OrbitalParticle[] = [];
    const embers: { x: number; y: number; vy: number; vx: number; alpha: number; size: number }[] = [];
    let shootingStar: ShootingStar = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      length: 120,
      alpha: 0,
      active: false,
    };

    const spawnFireworkBurst = (cx: number, cy: number) => {
      const palette = ["#FBBF24", "#FDE047", "#34D399", "#F59E0B", "#FFFBEB", "#A78BFA"];
      const count = isMobile ? 22 : 36;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 1.8 + Math.random() * 4.4;
        fireworks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.01,
          color: palette[i % palette.length],
          size: 1.8 + Math.random() * 2.2,
        });
      }
    };

    if (mode === "WINNER") {
      const starCount = isMobile ? 20 : 38;
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          phase: Math.random() * Math.PI * 2,
          speed: 0.03 + Math.random() * 0.04,
          size: 1.5 + Math.random() * 2.5,
          alpha: 0.4 + Math.random() * 0.6,
        });
      }
      const coinCount = isMobile ? 10 : 18;
      for (let i = 0; i < coinCount; i++) {
        coins.push({
          x: Math.random() * width,
          y: height + Math.random() * 140,
          vy: -(1.2 + Math.random() * 1.6),
          vx: (Math.random() - 0.5) * 0.6,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: 0.04 + Math.random() * 0.05,
          size: 9 + Math.random() * 6,
          alpha: 0.85,
        });
      }
      spawnFireworkBurst(width * 0.25, height * 0.32);
      spawnFireworkBurst(width * 0.75, height * 0.28);
    } else if (mode === "PENDING") {
      const count = isMobile ? 22 : 38;
      for (let i = 0; i < count; i++) {
        orbitals.push({
          angle: (Math.PI * 2 * i) / count,
          radiusX: (width * 0.16) + Math.random() * (width * 0.28),
          radiusY: (height * 0.16) + Math.random() * (height * 0.26),
          speed: (0.002 + Math.random() * 0.003) * (i % 2 === 0 ? 1 : -1),
          size: i % 5 === 0 ? 15 : 2.2 + Math.random() * 2.4,
          alpha: 0.25 + Math.random() * 0.55,
          isQuestion: i % 5 === 0,
          color: i % 3 === 0 ? "#FBBF24" : "#A5B4FC",
        });
      }
    } else {
      // NOT_WINNER: fading golden embers + calm stars + shooting star
      const starCount = isMobile ? 24 : 44;
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.85,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.02,
          size: 1 + Math.random() * 2,
          alpha: 0.3 + Math.random() * 0.5,
        });
      }
      const emberCount = isMobile ? 16 : 28;
      for (let i = 0; i < emberCount; i++) {
        embers.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vy: -(0.25 + Math.random() * 0.45),
          vx: (Math.random() - 0.5) * 0.35,
          alpha: 0.55 + Math.random() * 0.35,
          size: 1.5 + Math.random() * 2.5,
        });
      }
      shootingStar = {
        x: width * 0.12,
        y: height * 0.26,
        vx: 7.5,
        vy: -2.4,
        length: 130,
        alpha: 1,
        active: true,
      };
    }

    let lastFireworkAt = startTime;
    let lastShootingStarAt = startTime;

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      if (mode === "WINNER") {
        // Trigger fireworks bursts during the first 6.5 seconds, then wind down cleanly
        if (elapsed < 6500 && now - lastFireworkAt > (isMobile ? 950 : 650)) {
          lastFireworkAt = now;
          spawnFireworkBurst(
            width * (0.15 + Math.random() * 0.7),
            height * (0.15 + Math.random() * 0.45)
          );
        }

        // Update fireworks
        for (let i = fireworks.length - 1; i >= 0; i--) {
          const p = fireworks[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.045;
          p.vx *= 0.985;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            fireworks.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Floating gold coins (slowly fade out after 8s so it doesn't run heavy indefinitely)
        const coinFade = elapsed > 8000 ? Math.max(0, 1 - (elapsed - 8000) / 3000) : 1;
        for (const c of coins) {
          c.y += c.vy;
          c.x += c.vx + Math.sin(c.rot) * 0.4;
          c.rot += c.rotSpeed;
          if (c.y < -30 && elapsed < 7500) {
            c.y = height + 20;
            c.x = Math.random() * width;
          }
          if (coinFade <= 0.02) continue;
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.globalAlpha = c.alpha * coinFade;
          const rx = Math.max(2, Math.abs(Math.cos(c.rot)) * c.size);
          ctx.fillStyle = "#FBBF24";
          ctx.strokeStyle = "#FEF08A";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, c.size, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (rx > c.size * 0.45) {
            ctx.fillStyle = "#78350F";
            ctx.font = `bold ${Math.round(c.size)}px sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("₹", 0, 1);
          }
          ctx.restore();
        }

        // Sparkling stars
        for (const s of stars) {
          s.phase += s.speed;
          const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(s.phase));
          ctx.save();
          ctx.globalAlpha = s.alpha * twinkle;
          ctx.fillStyle = "#FEF08A";
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Stop RAF after 11.5s once fireworks and coins have finished
        if (elapsed > 11500 && fireworks.length === 0) {
          ctx.clearRect(0, 0, width, height);
          return;
        }
      } else if (mode === "PENDING") {
        const cx = width / 2;
        const cy = height / 2;
        for (const o of orbitals) {
          o.angle += o.speed;
          const px = cx + Math.cos(o.angle) * o.radiusX;
          const py = cy + Math.sin(o.angle) * o.radiusY;
          ctx.save();
          ctx.globalAlpha = o.alpha;
          ctx.fillStyle = o.color;
          if (o.isQuestion) {
            ctx.font = `700 ${o.size}px sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("?", px, py);
          } else {
            ctx.beginPath();
            ctx.arc(px, py, o.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      } else {
        // NOT_WINNER: twilight stars, fading golden embers, shooting star
        for (const s of stars) {
          s.phase += s.speed;
          const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(s.phase));
          ctx.save();
          ctx.globalAlpha = s.alpha * twinkle;
          ctx.fillStyle = "#E0E7FF";
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Golden particles slowly fading away
        for (const e of embers) {
          e.y += e.vy;
          e.x += e.vx;
          e.alpha = Math.max(0, e.alpha - 0.0014);
          if (e.alpha > 0.01) {
            ctx.save();
            ctx.globalAlpha = e.alpha;
            ctx.fillStyle = "#FCD34D";
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        // Shooting star crossing the screen periodically (max 3 times, then calm stillness)
        if (!shootingStar.active && elapsed < 12000 && now - lastShootingStarAt > 4200) {
          lastShootingStarAt = now;
          shootingStar = {
            x: width * (0.08 + Math.random() * 0.2),
            y: height * (0.28 + Math.random() * 0.15),
            vx: isMobile ? 5.5 : 8.2,
            vy: -2.2,
            length: isMobile ? 90 : 145,
            alpha: 1,
            active: true,
          };
        }

        if (shootingStar.active) {
          shootingStar.x += shootingStar.vx;
          shootingStar.y += shootingStar.vy;
          if (shootingStar.x > width * 0.92 || shootingStar.y < 10) {
            shootingStar.alpha -= 0.08;
          }
          if (shootingStar.alpha <= 0) {
            shootingStar.active = false;
          } else {
            const tailX = shootingStar.x - shootingStar.vx * 12;
            const tailY = shootingStar.y - shootingStar.vy * 12;
            const grad = ctx.createLinearGradient(
              shootingStar.x,
              shootingStar.y,
              tailX,
              tailY
            );
            grad.addColorStop(0, `rgba(254, 240, 138, ${shootingStar.alpha})`);
            grad.addColorStop(0.4, `rgba(196, 181, 253, ${shootingStar.alpha * 0.6})`);
            grad.addColorStop(1, "rgba(196, 181, 253, 0)");

            ctx.save();
            ctx.strokeStyle = grad;
            ctx.lineWidth = 3;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(shootingStar.x, shootingStar.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();

            ctx.fillStyle = `rgba(255, 251, 235, ${shootingStar.alpha})`;
            ctx.beginPath();
            ctx.arc(shootingStar.x, shootingStar.y, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [mode, active, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
