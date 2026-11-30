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
 * Custom cursor (§3.9). A dot that tracks the pointer exactly and a ring that
 * trails it. Enabled only on `(hover: hover) and (pointer: fine)` devices and
 * disabled under `prefers-reduced-motion`; the native cursor is preserved on
 * text inputs and focus rings are never hidden.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  // Media queries are an external store, so read them without a mount effect.
  const enabled = useSyncExternalStore(subscribePointer, getPointerEnabled, () => false);
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    document.body.dataset.customCursor = "true";
    return () => {
      delete document.body.dataset.customCursor;
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let ringX = pointerX;
    let ringY = pointerY;
    let hovering = false;
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;

      const target = event.target as HTMLElement | null;
      const interactive = target?.closest("a, button, [data-cursor], input, textarea, select");
      const isTextInput = target?.closest("input, textarea, select");
      hovering = Boolean(interactive) && !isTextInput;

      const labelValue = target?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? null;
      setLabel((previous) => (previous === labelValue ? previous : labelValue));
    };

    const onLeave = () => {
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };
    const onEnter = () => {
      dot.style.opacity = "1";
      ring.style.opacity = "1";
    };

    const loop = () => {
      ringX += (pointerX - ringX) * 0.18;
      ringY += (pointerY - ringY) * 0.18;
      dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${
        hovering ? 1.9 : 1
      })`;
      frame = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[60] size-1.5 rounded-full bg-accent"
      />
      <div
        ref={ringRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[60] flex size-8 items-center justify-center rounded-full border border-accent/60 transition-[width,height] duration-200"
      >
        <span className="type-mono text-[0.55rem] tracking-[0.18em] text-accent uppercase">
          {label ?? ""}
        </span>
      </div>
    </>
  );
}
