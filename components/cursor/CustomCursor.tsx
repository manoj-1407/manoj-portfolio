"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribePointer(onChange: () => void) {
  const pointer = window.matchMedia(POINTER_QUERY);
  const motion = window.matchMedia(MOTION_QUERY);
  pointer.addEventListener("change", onChange);
  motion.addEventListener("change", onChange);
  return () => {
    pointer.removeEventListener("change", onChange);
    motion.removeEventListener("change", onChange);
  };
}

function getPointerEnabled() {
  return window.matchMedia(POINTER_QUERY).matches && !window.matchMedia(MOTION_QUERY).matches;
}

/**
 * A themed arrow cursor — the shape everyone already knows, painted in the
 * site's own ink and accent instead of the OS default. The tip is the exact
 * pointer hotspot (no lag, no offset), it tints to the accent and lifts
 * slightly over anything clickable, and a soft ring ripples out on press.
 *
 * Enabled only on `(hover: hover) and (pointer: fine)` devices and disabled
 * under `prefers-reduced-motion`; text inputs keep the native caret cursor and
 * focus rings are never hidden.
 */
export function CustomCursor() {
  const pointerRef = useRef<HTMLDivElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);
  const enabled = useSyncExternalStore(subscribePointer, getPointerEnabled, () => false);
  const [hot, setHot] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    document.body.dataset.customCursor = "true";
    return () => {
      delete document.body.dataset.customCursor;
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const pointer = pointerRef.current;
    const ripple = rippleRef.current;
    if (!pointer) return;

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let isHot = false;
    let pressed = false;
    let scale = 1;
    let frame = 0;

    const targetScale = () => (isHot ? 1.12 : 1) * (pressed ? 0.86 : 1);

    const onMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;

      const target = event.target as HTMLElement | null;
      const overText = Boolean(target?.closest("input, textarea, select"));
      const interactive = Boolean(
        target?.closest("a, button, [role='button'], summary, label, [data-cursor]"),
      );
      const next = interactive && !overText;
      if (next !== isHot) {
        isHot = next;
        setHot(next);
      }
    };

    const onDown = (event: PointerEvent) => {
      pressed = true;
      if (!ripple) return;
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      ripple.animate(
        [
          { transform: "translate(-50%, -50%) scale(0.25)", opacity: 0.5 },
          { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
        ],
        { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    };

    const onUp = () => {
      pressed = false;
    };

    const onLeave = () => {
      pointer.style.opacity = "0";
    };
    const onEnter = () => {
      pointer.style.opacity = "1";
    };

    const loop = () => {
      scale += (targetScale() - scale) * 0.22;
      pointer.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) scale(${scale.toFixed(3)})`;
      frame = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={pointerRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[60] transition-opacity duration-200"
        style={{ willChange: "transform", transformOrigin: "0 0" }}
      >
        {/* The hotspot is the arrow tip at (0,0); the stroke is allowed to bleed
            past the viewBox so the outline stays crisp. */}
        <svg
          width="22"
          height="22"
          viewBox="0 0 20 20"
          style={{ overflow: "visible", display: "block" }}
          className={hot ? "fill-accent stroke-bg" : "fill-ink stroke-bg"}
        >
          <path
            d="M0 0 L0 15.4 L4.1 11.6 L6.9 17.8 L9.7 16.6 L7 10.8 L13.3 10.4 Z"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div
        ref={rippleRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[58] size-12 rounded-full border border-accent/60 opacity-0"
        style={{ willChange: "transform" }}
      />
    </>
  );
}
