import { useEffect, useState } from "react";
import type {
  SeasonalParticleIntensity,
  SeasonalParticleKind,
} from "@contracts/seasonalThemes";

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  sway: number;
  rot: number;
  rotSpeed: number;
  alpha: number;
  color: string;
}

const CONFETTI_PALETTE = ["#f59e0b", "#ef4444", "#10b981", "#3b82f6", "#8b5cf6"];

function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  overLightBg: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = overLightBg
    ? "rgba(148, 163, 184, 0.68)"
    : "rgba(255, 255, 255, 0.90)";
  ctx.fillStyle = overLightBg
    ? "rgba(186, 230, 253, 0.75)"
    : "rgba(255, 255, 255, 0.92)";
  ctx.lineWidth = Math.max(0.9, r * 0.22);
  ctx.lineCap = "round";

  if (r < 3.2) {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    for (let a = 0; a < 3; a++) {
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
  }
  ctx.restore();
}

/** Camada leve em tela cheia (pointer-events-none) com partículas sazonais adaptadas ao contraste da página. */
export default function SeasonalCanvasOverlay({
  particle,
  intensity,
  darkSurface = false,
}: {
  particle: SeasonalParticleKind;
  intensity: SeasonalParticleIntensity;
  darkSurface?: boolean;
}) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const enabled = particle !== "none" && intensity !== "off" && !reducedMotion;

  useEffect(() => {
    if (!enabled) return;
    const canvas = document.getElementById("seasonal-canvas-overlay") as HTMLCanvasElement | null;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let darkBands: Array<{ top: number; bottom: number }> = [];

    const measureDarkBands = () => {
      if (darkSurface) {
        darkBands = [{ top: 0, bottom: height }];
        return;
      }
      const els = document.querySelectorAll<HTMLElement>('[data-seasonal-dark="true"]');
      const next: Array<{ top: number; bottom: number }> = [];
      els.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < height) {
          next.push({ top: rect.top, bottom: rect.bottom });
        }
      });
      darkBands = next;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureDarkBands();
    };

    resize();

    const isMobile = width < 768;
    const count =
      intensity === "media" ? (isMobile ? 48 : 76) : isMobile ? 28 : 46;

    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: particle === "snow" ? 2.2 + Math.random() * 3.8 : 2.5 + Math.random() * 3.2,
      vx: (Math.random() - 0.5) * 0.48,
      vy:
        particle === "embers"
          ? -(0.42 + Math.random() * 0.85)
          : 0.55 + Math.random() * 1.05,
      sway: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      alpha: 0.55 + Math.random() * 0.4,
      color: CONFETTI_PALETTE[i % CONFETTI_PALETTE.length],
    }));

    let rafId = 0;
    let pausedByVisibility = document.hidden;

    const isOverLightBg = (y: number): boolean => {
      if (darkSurface) return false;
      for (let i = 0; i < darkBands.length; i++) {
        if (y >= darkBands[i].top && y <= darkBands[i].bottom) return false;
      }
      return true;
    };

    const tick = () => {
      if (pausedByVisibility) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.sway += 0.018;
        p.x += p.vx + Math.sin(p.sway) * 0.28;
        p.y += p.vy;
        p.rot += p.rotSpeed;

        if (p.y > height + 12) {
          p.y = -10;
          p.x = Math.random() * width;
        } else if (p.y < -12) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x > width + 12) p.x = -10;
        else if (p.x < -12) p.x = width + 10;

        const overLight = isOverLightBg(p.y);
        ctx.globalAlpha = p.alpha;

        if (particle === "snow") {
          drawSnowflake(ctx, p.x, p.y, p.r, p.rot, overLight);
        } else if (particle === "sparkles" || particle === "gold_dust") {
          ctx.fillStyle = overLight ? "#d97706" : "#fde047";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else if (particle === "hearts") {
          ctx.fillStyle = overLight ? "#e11d48" : "#fda4af";
          ctx.font = `${Math.round(10 + p.r * 2)}px sans-serif`;
          ctx.fillText("♥", p.x, p.y);
        } else if (particle === "petals") {
          ctx.fillStyle = overLight ? "#f472b6" : "#fbcfe8";
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.r * 1.2, p.r * 0.65, p.rot, 0, Math.PI * 2);
          ctx.fill();
        } else if (particle === "confetti") {
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.r * 1.6, p.r * 0.9);
        } else {
          ctx.fillStyle = overLight ? "#ea580c" : "#fbbf24";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      pausedByVisibility = document.hidden;
      if (!pausedByVisibility) {
        measureDarkBands();
        rafId = window.requestAnimationFrame(tick);
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", measureDarkBands, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (!pausedByVisibility) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", measureDarkBands);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [enabled, particle, intensity, darkSurface]);

  if (!enabled) return null;

  return (
    <canvas
      id="seasonal-canvas-overlay"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
      aria-hidden="true"
    />
  );
}
