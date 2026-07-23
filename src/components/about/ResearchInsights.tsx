"use client";

import { motion } from "framer-motion";
import { Carousel } from "@/components/ui/Carousel";

const insights = [
  {
    quote: "I would use something like this if I knew no one would find out it was me.",
    context: "Common theme among survivor respondents, on anonymity",
  },
  {
    quote:
      "Right now I have no idea what happens after someone reports. A phone or webpage that shows me the status would change that.",
    context: "Common theme among survivor respondents, on transparency",
  },
  {
    quote:
      "We lose time and cases fall through because health, legal, and police records are not connected.",
    context: "Common theme among social worker respondents, on coordination",
  },
  {
    quote:
      "If it is free and private, that removes the two biggest reasons people do not come forward.",
    context: "Common theme among district gender officer respondents",
  },
];

export function ResearchInsights() {
  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="mb-4 max-w-150">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            What we heard
          </p>
          <h2 className="text-balance font-display text-[30px] font-semibold leading-tight text-midnight sm:text-[36px]">
            60 conversations shaped this platform.
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-ink/55">
            Composite reflections drawn from recurring themes in interviews with survivors, social
            workers, and district gender officers. They are not verbatim or attributed to any one
            individual, which protects confidentiality.
          </p>
        </div>

        <div className="mt-10">
          <Carousel itemClassName="w-[85%] sm:w-[440px]">
            {insights.map((item, index) => (
              <motion.div
                key={item.context}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.06 }}
                className="flex h-full flex-col justify-between rounded-2xl border border-ink/8 bg-white p-8"
              >
                <p className="font-display text-[19px] italic leading-snug text-midnight">
                  {item.quote}
                </p>
                <p className="mt-6 text-[12.5px] uppercase tracking-widest text-ink/40">
                  {item.context}
                </p>
              </motion.div>
            ))}
          </Carousel>
        </div>
      </div>
    </section>
  );
}
