import { AssistanceHero } from "@/components/assistance/AssistanceHero";
import { HotlineBar } from "@/components/assistance/HotlineBar";
import { ServiceDirectory } from "@/components/assistance/ServiceDirectory";
import { SafetyPlanning } from "@/components/assistance/SafetyPlanning";
import { AssistanceFAQ } from "@/components/assistance/AssistanceFAQ";
import { AssistanceCTA } from "@/components/assistance/AssistanceCTA";

export default function AssistancePage() {
  return (
    <>
      <AssistanceHero />
      <HotlineBar />
      <ServiceDirectory />
      <SafetyPlanning />
      <AssistanceFAQ />
      <AssistanceCTA />
    </>
  );
}
