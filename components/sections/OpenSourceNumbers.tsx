import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { openSourceStats } from "@/content/open-source";

/** "Open source in numbers" — real counts only (§3.10, §12.2). */
export function OpenSourceNumbers() {
  const stats = openSourceStats;

  const figures = [
    { value: stats.mergedPrs, label: "Merged pull requests" },
    { value: stats.repositories, label: "Open-source repositories" },
    { value: stats.kubescapePrs, label: "Merged into Kubescape" },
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
      <dl className="grid grid-cols-1 gap-8 sm:grid-cols-3">
        {figures.map((figure) => (
          <div key={figure.label} className="border-t border-line pt-4">
            <dd className="font-[family-name:var(--font-display)] text-[clamp(3rem,2rem+4vw,5rem)] leading-none">
              {figure.value}
            </dd>
            <dt className="type-label mt-3">{figure.label}</dt>
          </div>
        ))}
      </dl>
      <p className="type-mono mt-8 text-muted">Counts from a manually verified contribution log.</p>
    </Section>
  );
}
