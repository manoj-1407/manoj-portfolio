import type { Metadata } from "next";
import { site } from "@/content/site";

export function serializeJsonLd(value: unknown): string {
  const serialized = JSON.stringify(value);
  if (serialized === undefined) {
    throw new TypeError("JSON-LD value must be serializable.");
  }

  const escapes: Record<string, string> = {
    "<": "\\u003c",
    ">": "\\u003e",
    "&": "\\u0026",
    "\u2028": "\\u2028",
    "\u2029": "\\u2029",
  };
  return serialized.replace(/[<>&\u2028\u2029]/g, (character) => escapes[character]);
}

/**
 * Shared SEO helpers (§4.8): per-page metadata plus the JSON-LD graphs for
 * `Person`, `WebSite` and `Article`.
 */

export function buildMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  tags,
}: {
  title: string;
  description: string;
  /** Absolute path beginning with "/". */
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  tags?: string[];
}): Metadata {
  const url = `${site.url}${path === "/" ? "" : path}`;
  const ogImage = `/og${path === "/" ? "/home" : path}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url,
      type,
      siteName: site.name,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      ...(publishedTime ? { publishedTime } : {}),
      ...(tags ? { tags } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    alternateName: site.handle,
    url: site.url,
    jobTitle: "Student — aspiring software engineer",
    knowsAbout: ["Distributed systems", "Go", "Java", "Python", "Open source"],
    sameAs: ["https://github.com/manoj-1407", "https://www.linkedin.com/in/g-manoj-kumar-50711237a/"],
    email: "mailto:manojkumar148700@gmail.com",
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description: site.proof,
    inLanguage: "en-GB",
  };
}

export function articleJsonLd({
  title,
  description,
  path,
  publishedTime,
  tags,
}: {
  title: string;
  description: string;
  path: string;
  publishedTime: string;
  tags: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    datePublished: publishedTime,
    keywords: tags.join(", "),
    url: `${site.url}${path}`,
    mainEntityOfPage: `${site.url}${path}`,
    author: { "@type": "Person", name: site.name, url: site.url },
  };
}
