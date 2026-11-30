import type { NextConfig } from "next";

/**
 * Security headers (PORTFOLIO_SPEC.md §4.6).
 *
 * NOTE on CSP: a strict, nonce-based `script-src` requires reading a per-request
 * nonce in the root layout via `headers()`, which forces every route to render
 * dynamically and defeats the static-first architecture (§4.1). We therefore
 * ship an origin-locked CSP that still allows inline scripts, and load the theme
 * bootstrap from a same-origin file rather than an inline `<script>`. See
 * docs/DECISIONS.md ("CSP without nonce") for the trade-off.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Content is read from disk at build time; keep the MDX tree in the file set
  // trace so ISR/route handlers can still read it after deployment.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // Enforce the canonical host (§6.5, "www redirect").
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.manojkumar.dev" }],
        destination: "https://manojkumar.dev/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
