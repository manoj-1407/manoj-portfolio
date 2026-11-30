import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Hero } from "@/components/sections/Hero";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { OpenSourceNumbers } from "@/components/sections/OpenSourceNumbers";
import { LatestWriting } from "@/components/sections/LatestWriting";
import { Playground } from "@/components/sections/Playground";
import { site } from "@/content/site";

/**
 * Home: hero, selected work, open-source numbers, latest thoughts, and a small
 * playable easter egg. Sections whose content is not yet real are hidden via
 * `site.sections`.
 */
export default function HomePage() {
  return (
    <Container>
      <Hero />
      {site.sections.work && <SelectedWork />}
      {site.sections.openSource && <OpenSourceNumbers />}
      {site.sections.writing && <LatestWriting />}
      <Section label="Just for fun" title="A little playground">
        <Playground />
      </Section>
    </Container>
  );
}
