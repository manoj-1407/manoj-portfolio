"use client";

import { useEffect, useRef } from "react";

type Particle = { x: number; y: number; vx: number; vy: number };

/**
 * Generative "drifting constellation" for the hero. Particles wander slowly,
 * link to nearby neighbours, and lean gently toward the pointer. Colours are
 * pulled live from the theme tokens, so it re-tints when the theme changes.
 *
 * Renders a single static frame under `prefers-reduced-motion`.
 */
export function HeroArt() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let particles: Particle[] = [];

    let accent = "#7c2531";
    let accent2 = "#1d6b5c";

    const readColors = () => {
      const styles = getComputedStyle(document.documentElement);
      accent = styles.getPropertyValue("--accent").trim() || accent;
      accent2 = styles.getPropertyValue("--accent-2").trim() || accent2;
    };

    const toRgb = (hex: string) => {
      const value = hex.replace("#", "");
      const full =
        value.length === 3
          ? value
              .split("")
              .map((c) => c + c)
              .join("")
          : value;
      const int = Number.parseInt(full, 16);
      if (Number.isNaN(int)) return { r: 124, g: 37, b: 49 };
      return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
    };

    const pointer = { x: 0.5, y: 0.5, active: false };

    const seed = () => {
      const target = Math.min(88, Math.max(28, Math.round((width * height) / 22000)));
      particles = Array.from({ length: target }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reduced.matches) draw(true);
    };

    const draw = (once = false) => {
      ctx.clearRect(0, 0, width, height);
      const rgbA = toRgb(accent);
      const rgbB = toRgb(accent2);
      const px = pointer.x * width;
      const py = pointer.y * height;
      const linkDist = Math.min(160, Math.max(96, width / 8));

      if (!once) {
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;

          if (pointer.active) {
            const dx = px - p.x;
            const dy = py - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 260 && dist > 0.001) {
              p.vx += (dx / dist) * 0.006;
              p.vy += (dy / dist) * 0.006;
            }
          }
          p.vx = Math.max(-0.5, Math.min(0.5, p.vx * 0.995));
          p.vy = Math.max(-0.5, Math.min(0.5, p.vy * 0.995));
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * 0.18;
            ctx.strokeStyle = `rgba(${rgbA.r}, ${rgbA.g}, ${rgbA.b}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const useB = i % 3 === 0;
        const rgb = useB ? rgbB : rgbA;
        ctx.beginPath();
        ctx.arc(p.x, p.y, useB ? 1.6 : 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.5)`;
        ctx.fill();
      }

      if (!once) frame = requestAnimationFrame(() => draw());
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width;
      pointer.y = (event.clientY - rect.top) / rect.height;
      pointer.active = pointer.x > -0.2 && pointer.x < 1.2 && pointer.y > -0.2 && pointer.y < 1.2;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onMotionChange = () => {
      cancelAnimationFrame(frame);
      readColors();
      if (reduced.matches) draw(true);
      else frame = requestAnimationFrame(() => draw());
    };

    readColors();
    resize();

    const observer = new ResizeObserver(() => {
      resize();
      cancelAnimationFrame(frame);
      if (!reduced.matches) frame = requestAnimationFrame(() => draw());
    });
    observer.observe(canvas);

    const themeObserver = new MutationObserver(readColors);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);
    reduced.addEventListener("change", onMotionChange);

    if (!reduced.matches) frame = requestAnimationFrame(() => draw());

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      reduced.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
  );
}
