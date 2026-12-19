import { useEffect, useRef } from "react";

interface StarfieldCanvasProps {
  enabled?: boolean;
  density?: number;
  className?: string;
}

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  speed: number;
  tint: string;
}

const STAR_TINTS = ["#e2e8f0", "#c4b5fd", "#a5f3fc", "#bfdbfe", "#f8fafc"];

export function StarfieldCanvas({ enabled = true, density = 95, className = "" }: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let frame = 0;
    let stars: Star[] = [];
    const pointer = { x: -1000, y: -1000 };

    const init = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 768 ? Math.round(density * 0.5) : density;
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.14,
        vy: (Math.random() - 0.5) * 0.14,
        r: Math.random() * 1.45 + 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.014,
        tint: STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)] ?? "#e2e8f0",
      }));
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const onMove = (e: MouseEvent) => { pointer.x = e.clientX; pointer.y = e.clientY; };
    const onLeave = () => { pointer.x = -1000; pointer.y = -1000; };

    let t = 0;
    const render = () => {
      t += 1;
      ctx.clearRect(0, 0, width, height);
      const linkDist = 115;
      for (let i = 0; i < stars.length; i += 1) {
        const a = stars[i]!;
        if (a.r < 1.15) continue;
        for (let j = i + 1; j < stars.length; j += 1) {
          const b = stars[j]!;
          if (b.r < 1.15) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < linkDist) {
            ctx.strokeStyle = "#a855f7";
            ctx.globalAlpha = (1 - d / linkDist) * 0.09;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < -10) s.x = width + 10;
        if (s.x > width + 10) s.x = -10;
        if (s.y < -10) s.y = height + 10;
        if (s.y > height + 10) s.y = -10;
        const pd = Math.hypot(s.x - pointer.x, s.y - pointer.y);
        if (pd < 180 && pd > 1) {
          s.x += ((pointer.x - s.x) / pd) * 0.06;
          s.y += ((pointer.y - s.y) / pd) * 0.06;
        }
        const twinkle = 0.28 + 0.58 * (0.5 + 0.5 * Math.sin(s.phase + t * s.speed));
        ctx.fillStyle = s.tint;
        if (s.r > 1.35) {
          ctx.globalAlpha = twinkle * 0.22;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = twinkle;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      frame = window.requestAnimationFrame(render);
    };

    init();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (enabled && !reduceMotion) {
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseleave", onLeave);
      frame = window.requestAnimationFrame(render);
    } else {
      drawStatic();
    }
    const onResize = () => {
      init();
      if (!enabled || reduceMotion) drawStatic();
    };
    window.addEventListener("resize", onResize);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled, density]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none fixed inset-0 z-0 ${className}`} />;
}
