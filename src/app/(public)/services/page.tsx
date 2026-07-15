import { ServicesHero } from "@/components/services/ServicesHero";
import { EligibilityBar } from "@/components/services/EligibilityBar";
import { ServiceCategoryTabs } from "@/components/services/ServiceCategoryTabs";
import { CoordinationFlow } from "@/components/services/CoordinationFlow";
import { ServicesFAQ } from "@/components/services/ServicesFAQ";
import { ServicesCTA } from "@/components/services/ServicesCTA";

export default function ServicesPage() {
  return (
    <>
      <ServicesHero />
      <EligibilityBar />
      <ServiceCategoryTabs />
      <CoordinationFlow />
      <ServicesFAQ />
      <ServicesCTA />
    </>
  );
}
