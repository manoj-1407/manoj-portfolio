import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { site } from "@/content/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Résumé",
  description: "G. Manoj Kumar — student and aspiring software engineer. Preview or download the résumé.",
  path: "/resume",
});

const RESUME_URL = "/G_Manoj_resume.pdf";

export default function ResumePage() {
  return (
    <Container>
      <header className="flex flex-wrap items-end justify-between gap-6 py-[var(--space-6)]">
        <div>
          <p className="type-label mb-3">Résumé</p>
          <h1 className="type-display max-w-[20ch]">{site.name}</h1>
          <p className="measure mt-4 text-lg text-muted">{site.positioning}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={RESUME_URL}
            download="G_Manoj_Resume.pdf"
            className="inline-flex min-h-11 items-center justify-center gap-2 bg-accent px-5 text-[0.9375rem] font-medium text-bg transition-opacity hover:opacity-90"
          >
            Download PDF
          </a>
          <Button href={RESUME_URL} external>
            Open in new tab
          </Button>
        </div>
      </header>

      <div className="overflow-hidden rounded-2xl border border-line bg-bg shadow-2xl">
        <object data={RESUME_URL} type="application/pdf" className="h-[75vh] w-full">
          <p className="p-6 text-center text-muted">
            Your browser can&apos;t display PDFs inline.{" "}
            <a href={RESUME_URL} className="text-accent underline">
              Download the résumé
            </a>{" "}
            instead.
          </p>
        </object>
      </div>

      <p className="type-mono mt-6 text-center text-muted">
        Prefer a different channel? Reach me on{" "}
        <a href="mailto:manojkumar148700@gmail.com" className="text-ink transition-colors hover:text-accent">
          email
        </a>{" "}
        or{" "}
        <a
          href="https://www.linkedin.com/in/g-manoj-kumar-50711237a/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-ink transition-colors hover:text-accent"
        >
          LinkedIn
        </a>
        .
      </p>
    </Container>
  );
}
