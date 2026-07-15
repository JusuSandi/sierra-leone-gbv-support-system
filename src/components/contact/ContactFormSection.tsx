import { ContactForm } from "./ContactForm";
import { ContactInfoPanel } from "./ContactInfoPanel";

export function ContactFormSection() {
  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <ContactForm />
          <ContactInfoPanel />
        </div>
      </div>
    </section>
  );
}
