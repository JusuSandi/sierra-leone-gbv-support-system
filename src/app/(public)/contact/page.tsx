import { ContactHero } from "@/components/contact/ContactHero";
import { ContactChannels } from "@/components/contact/ContactChannels";
import { ContactFormSection } from "@/components/contact/ContactFormSection";
import { ContactFAQ } from "@/components/contact/ContactFAQ";

export default function ContactPage() {
  return (
    <>
      <ContactHero />
      <ContactChannels />
      <ContactFormSection />
      <ContactFAQ />
    </>
  );
}
