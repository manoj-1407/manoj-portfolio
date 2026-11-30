/**
 * Editable content for the `/now` page (§2, §7 — "update /now monthly").
 * Keep it short and truthful; it is a status note, not a blog post.
 */

export const nowUpdated = "2026-11-30";

export const nowItems: { heading: string; body: string }[] = [
  {
    heading: "Building Helios",
    body: "An LSM-tree storage engine in Java with a Raft-replicated write-ahead log in Go. The current focus is compaction and the failure paths around leader changes.",
  },
  {
    heading: "Contributing upstream",
    body: "Continuing small, correct fixes in Go, Rust and Python projects — most recently around inventory diffing, path matching and crash handling.",
  },
  {
    heading: "Open to work",
    body: "Taking on a small number of backend builds and bug hunts. Clear scope, written handover, tests included.",
  },
];

export const nowReading: string[] = [
  "Designing Data-Intensive Applications — Martin Kleppmann",
  "The Raft paper (In Search of an Understandable Consensus Algorithm)",
];
