import { AboutHero } from "@/components/about/AboutHero";
import { MissionSection } from "@/components/about/MissionSection";
import { SystemsCarousel } from "@/components/about/SystemsCarousel";
import { ObjectivesAccordion } from "@/components/about/ObjectivesAccordion";
import { ResearchInsights } from "@/components/about/ResearchInsights";
import { Roadmap } from "@/components/about/Roadmap";
import { SDGStrip } from "@/components/about/SDGStrip";
import { AboutFAQ } from "@/components/about/AboutFAQ";
import { AboutCTA } from "@/components/about/AboutCTA";

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <MissionSection />
      <SystemsCarousel />
      <ObjectivesAccordion />
      <ResearchInsights />
      <Roadmap />
      <SDGStrip />
      <AboutFAQ />
      <AboutCTA />
    </>
  );
}
