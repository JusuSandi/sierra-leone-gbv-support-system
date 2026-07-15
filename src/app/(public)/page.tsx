import { Hero } from "@/components/home/Hero";
import { TrustBar } from "@/components/home/TrustBar";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ActionCards } from "@/components/home/ActionCards";
import { TypesOfSupport } from "@/components/home/TypesOfSupport";
import { SupportTeaser } from "@/components/home/SupportTeaser";
import { FAQ } from "@/components/home/FAQ";
import { PartnersStrip } from "@/components/home/PartnersStrip";
import { FinalCTA } from "@/components/home/FinalCTA";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <HowItWorks />
      <ActionCards />
      <TypesOfSupport />
      <SupportTeaser />
      <FAQ />
      <PartnersStrip />
      <FinalCTA />
    </>
  );
}
