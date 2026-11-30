import type { Metadata } from "next";
import { FileText, Download, ArrowUpRight } from "lucide-react";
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
        <div className="min-w-0">
          <p className="type-label mb-3 flex items-center gap-2">
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            Résumé
          </p>
          <h1 className="type-display max-w-[20ch]">{site.name}</h1>
          <p className="measure mt-4 text-base text-muted sm:text-lg">{site.positioning}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={RESUME_URL}
            download="G_Manoj_Resume.pdf"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-6 text-[0.9375rem] font-medium tracking-tight text-bg shadow-[var(--shadow-2)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-3)]"
          >
            <Download aria-hidden className="size-4" strokeWidth={1.75} />
            Download PDF
          </a>
          <Button href={RESUME_URL} external>
            Open in new tab
            <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.5} />
          </Button>
        </div>
      </header>

      {/* Mobile browsers generally do not render inline PDF <object> frames reliably. */}
      <div className="glass-card flex flex-col items-start gap-4 rounded-2xl p-6 md:hidden">
        <div className="flex items-center gap-3">
          <span className="clay-chip inline-flex size-11 items-center justify-center text-accent">
            <FileText aria-hidden className="size-5" strokeWidth={1.5} />
          </span>
          <div>
            <p className="font-medium text-ink">G_Manoj_Resume.pdf</p>
            <p className="type-mono text-xs text-muted">PDF document · Ready to view or save</p>
          </div>
        </div>
        <p className="text-sm text-muted">
          Mobile browsers display PDFs best in their native viewer. Open it in a new tab or download a copy
          above.
        </p>
      </div>

      <div className="hidden overflow-hidden rounded-2xl border border-line bg-bg shadow-2xl md:block">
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

      <p className="type-mono mt-8 pb-8 text-center text-muted">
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
