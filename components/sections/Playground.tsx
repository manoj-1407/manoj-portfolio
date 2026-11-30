"use client";

import { useEffect, useRef, useState } from "react";

type Phase = "idle" | "playing" | "over";
type Block = { x: number; w: number };
type Falling = {
  x: number;
  w: number;
  level: number;
  drop: number;
  vy: number;
  vx: number;
  rot: number;
  vr: number;
};

const BEST_KEY = "tower-best";
const BLOCK_H = 26;
const GROUND_PAD = 34;
const BASE_W_RATIO = 0.44;

/**
 * The playground game: a stacking game. A block slides back and forth above
 * the tower — drop it in line with the block below and only the overlap
 * survives; the overhang shears off and falls. Miss entirely and the run ends.
 *
 * Block colours cycle through the theme's three accents, so the tower is
 * painted with the site's own palette in both light and dark themes.
 *
 * All mutable game state lives inside the effect closure; React state is only
 * used for the numbers rendered in the chrome around the canvas.
 */
export function Playground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startRef = useRef<() => void>(() => {});
  const dropRef = useRef<() => void>(() => {});

  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Stable non-null alias so the hoisted helpers keep their type narrowing.
    const context = ctx;

    let width = 1;
    let height = 1;
    let frame = 0;
    let last = 0;
    let cam = 0;

    let phaseNow: Phase = "idle";
    let scoreNow = 0;
    let flash = 0;

    let blocks: Block[] = [];
    let falling: Falling[] = [];
    let current: { x: number; w: number; dir: number; speed: number } | null = null;

    let accent = "#7c2531";
    let accent2 = "#1d6b5c";
    let gold = "#94741f";
    let palette: Array<[number, number, number]> = [];

    const parseHex = (hex: string): [number, number, number] => {
      const value = hex.trim().replace("#", "");
      const full =
        value.length === 3
          ? value
              .split("")
              .map((c) => c + c)
              .join("")
          : value;
      const int = Number.parseInt(full, 16);
      if (Number.isNaN(int)) return [124, 37, 49];
      return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
    };

    const mix = (
      a: [number, number, number],
      b: [number, number, number],
      t: number,
    ): [number, number, number] => [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];

    const readColors = () => {
      const styles = getComputedStyle(document.documentElement);
      accent = styles.getPropertyValue("--accent").trim() || accent;
      accent2 = styles.getPropertyValue("--accent-2").trim() || accent2;
      gold = styles.getPropertyValue("--gold").trim() || gold;
      palette = [parseHex(accent), parseHex(accent2), parseHex(gold)];
    };

    /** A colour that walks the accent → accent-2 → gold loop as the tower grows. */
    const colorAt = (level: number): [number, number, number] => {
      if (palette.length < 3) return [124, 37, 49];
      const pos = (level * 0.42) % 3;
      const index = Math.floor(pos);
      return mix(palette[index], palette[(index + 1) % 3], pos - index);
    };

    const computeCam = () => {
      cam = Math.max(0, (blocks.length + 1) * BLOCK_H + GROUND_PAD + 28 - height);
    };

    const levelY = (level: number) => height - GROUND_PAD - (level + 1) * BLOCK_H + cam;

    const pathRect = (x: number, y: number, w: number, h: number, r: number) => {
      const rr = Math.max(0, Math.min(r, w / 2, h / 2));
      context.beginPath();
      context.moveTo(x + rr, y);
      context.arcTo(x + w, y, x + w, y + h, rr);
      context.arcTo(x + w, y + h, x, y + h, rr);
      context.arcTo(x, y + h, x, y, rr);
      context.arcTo(x, y, x + w, y, rr);
      context.closePath();
    };

    const drawBlock = (
      x: number,
      y: number,
      w: number,
      colour: [number, number, number],
      alpha: number,
      rot = 0,
    ) => {
      if (w <= 0.5) return;
      context.save();
      context.globalAlpha = alpha;
      if (rot) {
        const cx = x + w / 2;
        const cy = y + BLOCK_H / 2;
        context.translate(cx, cy);
        context.rotate(rot);
        context.translate(-cx, -cy);
      }
      context.fillStyle = `rgb(${colour[0]}, ${colour[1]}, ${colour[2]})`;
      pathRect(x, y, w, BLOCK_H, 6);
      context.fill();
      if (w > 10) {
        context.fillStyle = "rgba(255, 255, 255, 0.16)";
        pathRect(x + 2.5, y + 2.5, w - 5, BLOCK_H * 0.32, 3);
        context.fill();
      }
      context.restore();
    };

    function render() {
      if (width < 2 || height < 2) return;
      computeCam();

      context.clearRect(0, 0, width, height);

      const cA = palette[0] ?? [124, 37, 49];
      const cB = palette[1] ?? [29, 107, 92];
      const grd = context.createLinearGradient(0, 0, 0, height);
      grd.addColorStop(0, `rgba(${cA[0]}, ${cA[1]}, ${cA[2]}, 0.06)`);
      grd.addColorStop(1, `rgba(${cB[0]}, ${cB[1]}, ${cB[2]}, 0.11)`);
      context.fillStyle = grd;
      context.fillRect(0, 0, width, height);

      for (let level = 0; level < blocks.length; level++) {
        drawBlock(blocks[level].x, levelY(level), blocks[level].w, colorAt(level), 1);
      }

      for (const piece of falling) {
        drawBlock(piece.x, levelY(piece.level) + piece.drop, piece.w, colorAt(piece.level), 0.9, piece.rot);
      }

      if (current && phaseNow === "playing") {
        const level = blocks.length;
        drawBlock(current.x, levelY(level), current.w, colorAt(level), 1);

        // Faint guide lines to help line the block up with the one below.
        context.strokeStyle = `rgba(${cA[0]}, ${cA[1]}, ${cA[2]}, 0.32)`;
        context.lineWidth = 1;
        const gy = levelY(level) + BLOCK_H;
        context.beginPath();
        context.moveTo(current.x, gy);
        context.lineTo(current.x, gy + BLOCK_H * 0.85);
        context.moveTo(current.x + current.w, gy);
        context.lineTo(current.x + current.w, gy + BLOCK_H * 0.85);
        context.stroke();
      }

      if (flash > 0 && blocks.length > 0) {
        const top = blocks[blocks.length - 1];
        context.globalAlpha = flash;
        context.fillStyle = "rgba(255, 255, 255, 0.8)";
        pathRect(top.x, levelY(blocks.length - 1), top.w, 3, 1.5);
        context.fill();
        context.globalAlpha = 1;
      }
    }

    function update(dt: number) {
      if (current) {
        current.x += (current.dir * current.speed * dt) / 1000;
        if (current.x <= 0) {
          current.x = 0;
          current.dir = 1;
        }
        const maxX = width - current.w;
        if (current.x >= maxX) {
          current.x = maxX;
          current.dir = -1;
        }
      }
      if (flash > 0) flash = Math.max(0, flash - dt / 420);
    }

    function updateFalling(dt: number) {
      if (falling.length === 0) return;
      const s = dt / 1000;
      for (const piece of falling) {
        piece.vy += 1500 * s;
        piece.drop += piece.vy * s;
        piece.x += piece.vx * s;
        piece.rot += piece.vr * s;
      }
      falling = falling.filter((piece) => piece.drop < height + 280);
    }

    function loop(time: number) {
      const dt = Math.min(48, time - (last || time));
      last = time;
      if (phaseNow === "playing") update(dt);
      updateFalling(dt);
      render();
      if (phaseNow === "over" && falling.length === 0) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(loop);
    }

    function spawnFalling(level: number, x: number, w: number) {
      if (w <= 0.5) return;
      falling.push({
        x,
        w,
        level,
        drop: 0,
        vy: -70,
        vx: (Math.random() - 0.5) * 90,
        rot: 0,
        vr: (Math.random() - 0.5) * 3.2,
      });
    }

    function endRound() {
      phaseNow = "over";
      setPhase("over");
      setBest((previous) => {
        const next = Math.max(previous, scoreNow);
        try {
          window.localStorage.setItem(BEST_KEY, String(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    }

    function dropBlock() {
      if (phaseNow !== "playing" || !current) return;
      const top = blocks[blocks.length - 1];
      const left = Math.max(current.x, top.x);
      const right = Math.min(current.x + current.w, top.x + top.w);
      const overlap = right - left;

      if (overlap <= 1) {
        spawnFalling(blocks.length, current.x, current.w);
        current = null;
        endRound();
        return;
      }

      const perfect = Math.abs(current.x - top.x) <= 2.5;
      const nextX = perfect ? top.x : left;
      const nextW = perfect ? top.w : overlap;

      spawnFalling(blocks.length, current.x, left - current.x);
      spawnFalling(blocks.length, right, current.x + current.w - right);

      blocks.push({ x: nextX, w: nextW });
      scoreNow += 1;
      setScore(scoreNow);
      if (perfect) flash = 1;

      // Alternate the direction of travel each level.
      const dir = scoreNow % 2 === 0 ? 1 : -1;
      current = {
        x: dir > 0 ? 0 : Math.max(0, width - nextW),
        w: nextW,
        dir,
        speed: Math.min(430, 130 + scoreNow * 13),
      };
    }

    function start() {
      const baseW = Math.max(40, width * BASE_W_RATIO);
      blocks = [{ x: (width - baseW) / 2, w: baseW }];
      falling = [];
      current = { x: 0, w: baseW, dir: 1, speed: 130 };
      scoreNow = 0;
      flash = 0;
      last = 0;
      phaseNow = "playing";
      setScore(0);
      setPhase("playing");
      readColors();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    }

    function resetIdle() {
      const baseW = Math.max(40, width * BASE_W_RATIO);
      blocks = [{ x: (width - baseW) / 2, w: baseW }];
      falling = [];
      current = null;
      scoreNow = 0;
      flash = 0;
      phaseNow = "idle";
      readColors();
      render();
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (phaseNow === "idle" || blocks.length === 0) {
        resetIdle();
        return;
      }
      if (current) current.x = Math.max(0, Math.min(current.x, width - current.w));
      for (const block of blocks) block.x = Math.max(0, Math.min(block.x, width - block.w));
      render();
    };

    startRef.current = start;
    dropRef.current = dropBlock;

    // Restore the best score from a previous visit.
    try {
      const stored = Number(window.localStorage.getItem(BEST_KEY));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage
      if (Number.isFinite(stored) && stored > 0) setBest(stored);
    } catch {
      /* storage may be unavailable; ignore */
    }

    resize();

    const onPointerDown = () => {
      if (phaseNow === "playing") dropBlock();
      else start();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const themeObserver = new MutationObserver(() => {
      readColors();
      render();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    canvas.addEventListener("pointerdown", onPointerDown);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  const handleAction = () => {
    if (phase === "playing") dropRef.current();
    else startRef.current();
  };

  return (
    <div className="glass-card overflow-hidden rounded-3xl p-4 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <p className="type-label">Playground</p>
          <p className="mt-1 text-sm text-muted">
            Drop each block on the one below. Miss, and the tower ends.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <span className="type-mono text-xs text-muted sm:text-[0.8125rem]">
            Blocks <span className="text-accent">{score}</span>
          </span>
          <span className="type-mono text-xs text-muted sm:text-[0.8125rem]">
            Best <span className="text-accent-2">{best}</span>
          </span>
          <button
            type="button"
            onClick={handleAction}
            className="min-h-9 rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5"
          >
            {phase === "idle" ? "Play" : phase === "playing" ? "Drop" : "Play again"}
          </button>
        </div>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          className="block h-[clamp(15rem,42vw,22rem)] w-full touch-none rounded-2xl border border-line bg-surface/40"
        />
        {phase !== "playing" && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-2xl bg-bg/50 backdrop-blur-[2px]">
            <div className="text-center">
              <p className="type-h3">{phase === "over" ? `Tower of ${score}` : "How high can you stack?"}</p>
              <p className="type-mono mt-2 text-muted">
                {phase === "over" ? "Click to build again." : "Click or tap to drop each block."}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
