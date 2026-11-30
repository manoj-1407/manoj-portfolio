import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Newsreader, Hanken_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/content/site";
import { personJsonLd, serializeJsonLd, websiteJsonLd } from "@/lib/seo";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SkipLink } from "@/components/layout/SkipLink";
import { CustomCursor } from "@/components/cursor/CustomCursor";
import { cn } from "@/lib/utils/cn";

/**
 * Display: Newsreader — a warm, literary serif with true italics.
 * Body: Hanken Grotesk — a soft humanist sans that pairs without competing.
 * Mono: Space Mono — characterful, slightly mechanical detail type.
 * Self-hosted by next/font at build time, `font-display: swap`, no layout shift.
 */
const display = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const body = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const mono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — curious student & aspiring software engineer`,
    template: `%s — ${site.name}`,
  },
  description: site.proof,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    "student",
    "software engineer",
    "distributed systems",
    "Go",
    "Java",
    "Python",
    "open source",
    "portfolio",
  ],
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": `${site.url}/rss.xml` },
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — curious student & aspiring software engineer`,
    description: site.proof,
    url: site.url,
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — curious student & aspiring software engineer`,
    description: site.proof,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2efe4" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1613" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-GB"
      className={cn(display.variable, body.variable, mono.variable)}
      suppressHydrationWarning
    >
      <body className="grain flex min-h-dvh flex-col">
        <Script src="/theme-init.js" strategy="beforeInteractive" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd([personJsonLd(), websiteJsonLd()]) }}
        />
        <ThemeProvider>
          <SkipLink />
          <Header />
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
