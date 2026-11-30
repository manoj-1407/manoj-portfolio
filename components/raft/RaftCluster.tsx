"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Signature element (§3.6): a five-node Raft cluster rendered as pure SVG and
 * driven by requestAnimationFrame. The leader emits heartbeats as pulses;
 * killing the leader triggers a re-election and a term increment.
 *
 * - pauses when scrolled off-screen (IntersectionObserver)
 * - static snapshot under `prefers-reduced-motion`
 * - driven entirely by button clicks, so it works identically on touch
 */

const NODE_COUNT = 5;
const VIEW = 300;
const CENTER = VIEW / 2;
const ORBIT = 104;
const NODE_R = 20;

const HEARTBEAT_INTERVAL_MS = 850;
const PULSE_DURATION_MS = 650;
const ELECTION_MS = 750;

type Node = { id: number; x: number; y: number; angle: number };

const NODES: Node[] = Array.from({ length: NODE_COUNT }, (_, index) => {
  const angle = (-90 + (360 / NODE_COUNT) * index) * (Math.PI / 180);
  return {
    id: index,
    angle,
    x: CENTER + ORBIT * Math.cos(angle),
    y: CENTER + ORBIT * Math.sin(angle),
  };
});

type Phase = "stable" | "electing";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia(MOTION_QUERY).matches;
}

export function RaftCluster() {
  const [leader, setLeader] = useState(0);
  const [term, setTerm] = useState(1);
  const [phase, setPhase] = useState<Phase>("stable");
  const [dead, setDead] = useState<number[]>([]);
  /** Leader being replaced during an election, for the live status line. */
  const [killedLeader, setKilledLeader] = useState<number | null>(null);

  const reduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);

  const svgRef = useRef<SVGSVGElement>(null);
  const pulseRefs = useRef<Array<SVGCircleElement | null>>([]);
  const visibleRef = useRef(true);
  const frameRef = useRef(0);

  // Mutable simulation state, read by the animation loop (avoids re-renders).
  const sim = useRef({
    leader: 0,
    term: 1,
    phase: "stable" as Phase,
    dead: new Set<number>(),
    start: new Map<number, number>(),
    electionAt: 0,
  });

  const killLeader = useCallback(() => {
    const state = sim.current;
    if (state.phase === "electing") return;
    const dying = state.leader;
    state.dead.add(dying);
    state.start.clear();
    state.phase = "electing";
    state.electionAt = performance.now() + ELECTION_MS;

    setDead([...state.dead]);
    setPhase("electing");
    setLeader(-1);
    setKilledLeader(dying);
  }, []);

  const reset = useCallback(() => {
    const state = sim.current;
    state.dead.clear();
    state.start.clear();
    state.phase = "stable";
    state.leader = 0;
    state.term += 1;

    setDead([]);
    setPhase("stable");
    setLeader(0);
    setTerm(state.term);
    setKilledLeader(null);
  }, []);

  // Main animation loop.
  useEffect(() => {
    if (reduced) return;
    const svg = svgRef.current;
    if (!svg) return;

    let last = performance.now();

    const step = (now: number) => {
      frameRef.current = requestAnimationFrame(step);
      if (!visibleRef.current) return;
      const delta = now - last;
      last = now;
      void delta;

      const state = sim.current;

      // Resolve a pending election.
      if (state.phase === "electing" && now >= state.electionAt) {
        const next = (state.leader + 1) % NODE_COUNT;
        let candidate = next;
        for (let i = 0; i < NODE_COUNT; i += 1) {
          const probe = (next + i) % NODE_COUNT;
          if (!state.dead.has(probe)) {
            candidate = probe;
            break;
          }
        }
        state.leader = candidate;
        state.term += 1;
        state.phase = "stable";
        state.start.clear();
        setLeader(candidate);
        setTerm(state.term);
        setPhase("stable");
        setKilledLeader(null);
      }

      // Heartbeats.
      for (const node of NODES) {
        const pulse = pulseRefs.current[node.id];
        if (!pulse) continue;

        const isSender = state.phase === "stable" && node.id === state.leader && !state.dead.has(node.id);
        const isTarget = state.phase === "stable" && node.id !== state.leader && !state.dead.has(node.id);

        if (!isSender && !isTarget) {
          pulse.setAttribute("opacity", "0");
          state.start.delete(node.id);
          continue;
        }

        if (isSender) {
          pulse.setAttribute("opacity", "0");
          continue;
        }

        const leaderNode = NODES[state.leader];
        let startedAt = state.start.get(node.id);
        if (startedAt === undefined) {
          startedAt = now;
          state.start.set(node.id, startedAt);
        }

        const elapsed = now - startedAt;
        if (elapsed >= PULSE_DURATION_MS + HEARTBEAT_INTERVAL_MS - PULSE_DURATION_MS) {
          // Restart the cycle.
          state.start.set(node.id, now);
          startedAt = now;
        }

        const progress = Math.min(1, (now - startedAt) / PULSE_DURATION_MS);
        const from = leaderNode;
        const to = node;
        const x = from.x + (to.x - from.x) * progress;
        const y = from.y + (to.y - from.y) * progress;

        pulse.setAttribute("cx", String(x));
        pulse.setAttribute("cy", String(y));
        pulse.setAttribute("opacity", String(progress >= 1 ? 0 : 0.9 * (1 - progress * 0.4)));
      }
    };

    frameRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameRef.current);
  }, [reduced]);

  // Pause when off-screen (§3.6).
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  const aliveCount = NODE_COUNT - dead.length;
  const status =
    phase === "electing"
      ? `Leader N${(killedLeader ?? 0) + 1} unreachable. Election in progress.`
      : `Term ${term}. Leader is node N${leader + 1}. ${aliveCount} of ${NODE_COUNT} nodes online.`;

  return (
    <figure className="border border-line bg-surface/50 p-5">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        role="img"
        aria-label="Diagram of a five-node Raft cluster with one leader and heartbeat traffic"
        className="mx-auto h-auto w-full max-w-[20rem]"
      >
        {/* ring edges */}
        {NODES.map((node) => {
          const next = NODES[(node.id + 1) % NODE_COUNT];
          return (
            <line
              key={`ring-${node.id}`}
              x1={node.x}
              y1={node.y}
              x2={next.x}
              y2={next.y}
              stroke="var(--line)"
              strokeWidth={1}
            />
          );
        })}

        {/* leader spokes */}
        {phase === "stable" &&
          NODES.filter((node) => node.id !== leader && !dead.includes(node.id)).map((node) => (
            <line
              key={`spoke-${node.id}`}
              x1={NODES[leader].x}
              y1={NODES[leader].y}
              x2={node.x}
              y2={node.y}
              stroke="var(--accent)"
              strokeWidth={1}
              opacity={0.35}
            />
          ))}

        {/* heartbeat pulses */}
        {NODES.map((node) => (
          <circle
            key={`pulse-${node.id}`}
            ref={(element) => {
              pulseRefs.current[node.id] = element;
            }}
            r={4}
            fill="var(--accent)"
            cx={CENTER}
            cy={CENTER}
            opacity={0}
          />
        ))}

        {/* nodes */}
        {NODES.map((node) => {
          const isDead = dead.includes(node.id);
          const isLeader = phase === "stable" && node.id === leader;
          return (
            <g key={`node-${node.id}`} opacity={isDead ? 0.35 : 1}>
              <circle
                cx={node.x}
                cy={node.y}
                r={NODE_R}
                fill="var(--bg)"
                stroke={isDead ? "var(--muted)" : isLeader ? "var(--accent)" : "var(--line)"}
                strokeWidth={isLeader ? 2 : 1}
              />
              {isLeader && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={NODE_R + 6}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={1}
                  opacity={0.4}
                />
              )}
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fontSize={12}
                fontFamily="var(--font-mono), monospace"
                fill={isDead ? "var(--muted)" : "var(--ink)"}
              >
                {isDead ? "×" : `N${node.id + 1}`}
              </text>
              {isLeader && (
                <text
                  x={node.x}
                  y={node.y - NODE_R - 12}
                  textAnchor="middle"
                  fontSize={9}
                  letterSpacing={1}
                  fontFamily="var(--font-mono), monospace"
                  fill="var(--accent)"
                >
                  LEADER
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <figcaption className="mt-4">
        <p aria-live="polite" className="type-mono text-muted">
          {status}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={killLeader}
            disabled={phase === "electing" || aliveCount <= 1}
            className="type-mono min-h-11 border border-accent px-4 text-ink transition-colors hover:bg-accent hover:text-bg disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:hover:bg-transparent"
          >
            Kill the leader
          </button>
          <button
            type="button"
            onClick={reset}
            className="type-mono min-h-11 border border-line px-4 text-muted transition-colors hover:border-ink hover:text-ink"
          >
            Reset cluster
          </button>
        </div>
        {reduced && (
          <p className="type-mono mt-3 text-muted">
            Animation disabled — reduced motion is preferred. The controls above still work.
          </p>
        )}
      </figcaption>
    </figure>
  );
}
