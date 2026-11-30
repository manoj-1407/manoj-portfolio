/**
 * Productised services (§3.10 "Services", §12.3). Prices are deliberately left
 * as `TODO(manoj)` — the spec says Manoj sets them, and inventing rates would
 * break the "no invented facts" rule (§0.5).
 */

export type Service = {
  slug: string;
  title: string;
  /** One-liner used on the home page teaser. */
  short: string;
  description: string;
  includes: string[];
  /** Price display string, or null while pricing is unset. */
  price: string | null;
};

export const services: Service[] = [
  {
    slug: "launch-site",
    title: "Launch Site",
    short: "A business website that loads fast and turns visitors into enquiries.",
    description:
      "A complete, fast, accessible website for a small business: designed, built, deployed and handed over. Static-first, so there is nothing to patch every month.",
    includes: [
      "Design and build of the full site",
      "Domain and hosting set-up",
      "Working contact form with email delivery",
      "Basic SEO: metadata, sitemap, structured data",
      "Handover session and written runbook",
    ],
    price: null, // TODO(manoj): set package price.
  },
  {
    slug: "bug-hunt",
    title: "Bug Hunt and Fix",
    short: "Diagnose a defect in an existing codebase and fix it properly.",
    description:
      "You have a bug you cannot pin down. I reproduce it, find the root cause, fix it with a regression test, and explain what happened — in Go, Java, Python or TypeScript.",
    includes: [
      "Reproduction of the reported defect",
      "Root-cause analysis with evidence",
      "Minimal fix plus a regression test",
      "Written summary of cause and change",
    ],
    price: null, // TODO(manoj): set fixed price / hourly rate.
  },
  {
    slug: "backend-build",
    title: "Backend / API Build",
    short: "A REST or gRPC service with a real schema, auth, tests and CI.",
    description:
      "A backend service built to be maintained: typed contracts, a PostgreSQL schema with migrations, authentication, integration tests and a CI pipeline from day one.",
    includes: [
      "REST or gRPC service",
      "PostgreSQL schema and migrations",
      "Authentication and authorisation",
      "Test suite and CI pipeline",
      "Deployment configuration",
    ],
    price: null, // TODO(manoj): set package price.
  },
  {
    slug: "automation",
    title: "Automation",
    short: "Lightweight workflow automation for calls, WhatsApp and email.",
    description:
      "Repetitive business processes — enquiry routing, reminders, follow-ups — automated with small, understandable integrations rather than a platform you have to license.",
    includes: [
      "Mapping of the current manual process",
      "Automation of calls, WhatsApp or email steps",
      "Failure notifications so nothing fails silently",
      "Documentation of the workflow",
    ],
    price: null, // TODO(manoj): set package price.
  },
  {
    slug: "contract",
    title: "Hourly / Contract Engineering",
    short: "Embedded help with a defined scope and a weekly report.",
    description:
      "Ongoing engineering support for a defined area of your system: a set number of hours per week, a written scope, and a short report each week on what changed.",
    includes: [
      "Agreed scope and hours",
      "Weekly written progress report",
      "Direct access during the engagement",
      "Handover notes at the end",
    ],
    price: null, // TODO(manoj): set hourly / retainer rate.
  },
];

export const processSteps = [
  {
    step: "01",
    title: "Enquiry",
    description: "You send the problem, the constraints and any deadline. I reply with questions or a plan.",
  },
  {
    step: "02",
    title: "Scope",
    description: "We agree what is in scope, what is explicitly not, and what done looks like.",
  },
  {
    step: "03",
    title: "Build",
    description: "I work in short increments and share progress. Tests come with the code, not after it.",
  },
  {
    step: "04",
    title: "Handover",
    description: "You get the code, the deployment, and a written runbook for what happens next.",
  },
] as const;

export const engagementModels = [
  { name: "Fixed price", description: "A defined deliverable for an agreed sum. Best when the scope is clear." },
  { name: "Hourly", description: "Billed per hour, reported weekly. Best for debugging and exploratory work." },
  { name: "Retainer", description: "A set number of hours each month. Best for ongoing maintenance." },
] as const;

export const faqs = [
  {
    question: "How quickly can you start?",
    answer: "Usually within a week of agreeing a scope. Small bug fixes often start sooner.",
  },
  {
    question: "What if the work takes longer than expected?",
    answer:
      "I flag it before it happens and we decide together. On fixed-price work, overruns are mine to absorb — they are a scoping error, not yours.",
  },
  {
    question: "Do you work with existing codebases?",
    answer: "Yes. Much of my open-source work is exactly that: reading a codebase someone else wrote and fixing it.",
  },
  {
    question: "What do you need from me to start?",
    answer: "Access to the code or systems involved, a description of the problem, and one person who can answer questions.",
  },
  {
    question: "How do we communicate?",
    answer: "Email by default, with a call when a call is faster. You get a written summary of any call.",
  },
] as const;

/** Things I will not take on — stated plainly so nobody has to ask (§3.10). */
export const willNotDo = [
  "WordPress theme tweaking — the value is in the engineering, not the theming.",
  "Work that requires me to invent metrics, testimonials or case studies.",
  "Content writing and copywriting — I build the system around your words.",
  "Anything involving user data I cannot store lawfully and securely.",
  "SEO manipulation, link building, or growth-hacking.",
] as const;
