import { Container } from "@/components/ui/Container";
import { Hero } from "@/components/sections/Hero";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { OpenSourceNumbers } from "@/components/sections/OpenSourceNumbers";
import { ServicesTeaser } from "@/components/sections/ServicesTeaser";
import { LatestWriting } from "@/components/sections/LatestWriting";
import { ContactCta } from "@/components/sections/ContactCta";
import { RaftCluster } from "@/components/raft/RaftCluster";
import { site } from "@/content/site";

/**
 * Home (§3.10): hero, selected work (3), open-source numbers, services teaser,
 * latest writing (2) and the contact CTA. Sections whose content is not yet
 * real are hidden via `site.sections` rather than shipped empty (§9).
 */
export default function HomePage() {
  return (
    <Container>
      <Hero>
        <RaftCluster />
      </Hero>

      {site.sections.work && <SelectedWork />}
      {site.sections.openSource && <OpenSourceNumbers />}
      {site.sections.services && <ServicesTeaser />}
      {site.sections.writing && <LatestWriting />}

      <ContactCta />
    </Container>
  );
}
