import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { services, processSteps, engagementModels, faqs, willNotDo } from "@/content/services";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Services",
  description:
    "Productised engineering services: launch sites, bug hunts, backend and API builds, automation, and hourly contract work — with a defined process and clear engagement models.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <Container>
      <PageHeader
        label="Services"
        title="What I do, how it works, what it costs"
        intro="Five productised offers, a four-step process and three ways to engage. Scope is agreed in writing before any work starts."
        action={
          <Button href="/contact" variant="primary">
            Start a project
          </Button>
        }
      />

      <Section label="Packages" title="Five ways to work together">
        <ul className="grid grid-cols-1 gap-px border border-line bg-line lg:grid-cols-2">
          {services.map((service) => (
            <li key={service.slug} className="flex flex-col bg-bg p-6 md:p-8">
              <h3 className="type-h3">{service.title}</h3>
              <p className="measure mt-3 text-muted">{service.description}</p>
              <ul className="mt-5 flex flex-col gap-2 text-sm">
                {service.includes.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden className="text-muted">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="type-mono mt-6 border-t border-line pt-4 text-muted">
                {service.price ?? "Priced per project — ask for a quote."}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section label="Process" title="Four steps, start to handover">
        <ol className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step) => (
            <li key={step.step} className="border-t border-line pt-4">
              <span className="type-mono text-accent">{step.step}</span>
              <h3 className="mt-3 text-lg">{step.title}</h3>
              <p className="mt-2 text-sm text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section label="Engagement" title="Three ways to engage">
        <dl className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {engagementModels.map((model) => (
            <div key={model.name} className="border-t border-line pt-4">
              <dt className="text-lg">{model.name}</dt>
              <dd className="mt-2 text-sm text-muted">{model.description}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section label="FAQ" title="Questions that come up">
        <div className="border-t border-line">
          {faqs.map((faq) => (
            <details key={faq.question} className="group border-b border-line py-5">
              <summary className="flex cursor-pointer items-center justify-between gap-4 text-lg marker:content-['']">
                {faq.question}
                <span aria-hidden className="type-mono text-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="measure mt-3 text-muted">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Section>

      <Section label="Not offered" title="What I will not do">
        <ul className="flex flex-col border-t border-line">
          {willNotDo.map((item) => (
            <li key={item} className="border-b border-line py-4 text-muted">
              {item}
            </li>
          ))}
        </ul>
      </Section>

      <Section label="Next step">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1.4fr)_auto] md:items-center">
          <p className="measure text-lg">
            Send the problem, the constraints and any deadline. I reply to every serious enquiry within one
            business day.
          </p>
          <Button href="/contact" variant="primary" className="self-start">
            Start a project
          </Button>
        </div>
      </Section>
    </Container>
  );
}
