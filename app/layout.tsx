import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { nav, site } from "@/content/site";
import { getOpenSource, getPosts, getProjects } from "@/lib/content/loader";
import { personJsonLd, serializeJsonLd, websiteJsonLd } from "@/lib/seo";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SkipLink } from "@/components/layout/SkipLink";
import { CustomCursor } from "@/components/cursor/CustomCursor";
import type { CommandItem } from "@/components/layout/CommandPalette";
import { cn } from "@/lib/utils/cn";

/**
 * Display: Instrument Serif. Body: Inter. Mono: JetBrains Mono (§3.4).
 * Self-hosted by next/font at build time, `font-display: swap`, no layout shift.
 */
const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — backend and distributed systems engineer`,
    template: `%s — ${site.name}`,
  },
  description: site.proof,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    "backend engineer",
    "distributed systems",
    "Go",
    "Java",
    "PostgreSQL",
    "Kubernetes",
    "open source",
  ],
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": `${site.url}/rss.xml` },
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — backend and distributed systems engineer`,
    description: site.proof,
    url: site.url,
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — backend and distributed systems engineer`,
    description: site.proof,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3EFE6" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0D0A" },
  ],
  colorScheme: "light dark",
};

/** Everything the command palette can navigate to (§2). */
function commandItems(): CommandItem[] {
  return [
    { href: "/", label: "Home", group: "Pages" },
    ...nav.map((item) => ({ href: item.href, label: item.label, group: "Pages" })),
    { href: "/now", label: "Now", group: "Pages" },
    ...getProjects().map((project) => ({
      href: `/work/${project.slug}`,
      label: project.frontmatter.title,
      group: "Work",
      keywords: project.frontmatter.stack.join(" "),
    })),
    ...getPosts().map((post) => ({
      href: `/writing/${post.slug}`,
      label: post.frontmatter.title,
      group: "Writing",
      keywords: post.frontmatter.tags.join(" "),
    })),
    ...getOpenSource().map((project) => ({
      href: "/open-source",
      label: project.name,
      group: "Open source",
      keywords: project.language ?? "",
    })),
  ];
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-GB"
      className={cn(display.variable, body.variable, mono.variable)}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <Script src="/theme-init.js" strategy="beforeInteractive" />
        <script
          type="application/ld+json"
          // Structured data (§4.8). Static, generated at build time.
          dangerouslySetInnerHTML={{ __html: serializeJsonLd([personJsonLd(), websiteJsonLd()]) }}
        />
        <ThemeProvider>
          <SkipLink />
          <Header commandItems={commandItems()} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <CustomCursor />
        </ThemeProvider>
      </body>
    </html>
  );
}
