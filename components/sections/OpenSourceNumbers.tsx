import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { openSourceStats } from "@/content/open-source";

/** "Open source in numbers" — real counts only (§3.10, §12.2). */
export function OpenSourceNumbers() {
  const stats = openSourceStats;

  const figures = [
    { value: stats.mergedPrs, label: "Merged pull requests", dotClass: "bg-accent" },
    { value: stats.repositories, label: "Open-source repositories", dotClass: "bg-accent-2" },
    { value: stats.kubescapePrs, label: "Merged into Kubescape", dotClass: "bg-gold" },
  ];

  return (
    <Section
      label="Open source in numbers"
      title="Contribution, not claims"
      action={
        <Button href="/open-source" variant="ghost">
          Contribution ledger →
        </Button>
      }
    >
      {/*
       * <dl> > <div> > (<dt> then <dd>) is valid HTML5 grouping syntax.
       * The <dt> must be a direct child of the grouping <div> — no nested flex
       * wrapper — otherwise axe-core's `only-dlitems` rule flags a violation.
       */}
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
        {figures.map((figure) => (
          <div key={figure.label} className="soft-card min-w-0 rounded-2xl p-6 sm:p-7">
            <dt className="type-label mb-4">
              <span aria-hidden className={`mr-2 inline-block size-2 rounded-full align-middle ${figure.dotClass}`} />
              {figure.label}
            </dt>
            <dd className="font-[family-name:var(--font-display)] text-[clamp(2.75rem,2rem+3.5vw,4.5rem)] leading-none">
              {figure.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="type-mono mt-6 text-muted">Counts from a manually verified contribution log.</p>
    </Section>
  );
}
