"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { HeartPulse, Home as HomeIcon, Scale, Stethoscope } from "lucide-react";

const types = [
  {
    icon: Stethoscope,
    title: "Medical care",
    body: "Confidential examinations, treatment, and referrals to listed clinics and hospitals near you.",
    image: "/images/gbvwoma.jpg",
    imageAlt: "Women receiving compassionate medical care in a safe, private healthcare setting"
  },
  {
    icon: Scale,
    title: "Legal support",
    body: "Understand your options and get connected with legal aid organizations, at no cost.",
    image: "/images/gbv officers.jpg",
    imageAlt: "Legal professionals providing guidance and support in a professional office setting"
  },
  {
    icon: HeartPulse,
    title: "Psychosocial care",
    body: "Counseling and trauma support from trained professionals, on your schedule.",
    image: "/images/gbvchild.jpg",
    imageAlt: "Child and counselor engaging in a supportive therapeutic conversation in a safe environment"
  },
  {
    icon: HomeIcon,
    title: "Safe shelter",
    body: "Emergency and short-term housing referrals for survivors who cannot safely return home.",
    image: "/images/support gbv.jpg",
    imageAlt: "Welcoming exterior of a safe shelter facility representing security and support"
  },
];

export function TypesOfSupport() {
  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="mb-14 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-130">
            <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
              What you can be connected to
            </p>
            <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-midnight sm:text-[38px]">
              One report can open the right support door.
            </h2>
          </div>
          <p className="max-w-95 text-[13.5px] leading-relaxed text-ink/58">
            You choose what you need. A case officer only connects you to the services relevant to
            your situation, and your tracking page shows the referrals linked to your case.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {types.map((type, index) => (
            <motion.div
              key={type.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.55, delay: index * 0.08 }}
              className="rounded-2xl border border-ink/8 bg-white p-6 transition-shadow hover:shadow-[0_16px_40px_rgba(18,22,58,0.08)]"
            >
              <Image
                src={type.image}
                alt={type.imageAlt}
                width={400}
                height={250}
                className="mb-4 rounded-xl object-cover"
                priority
              />
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-safe-teal/10">
                <type.icon size={19} className="text-safe-teal-deep" strokeWidth={1.8} />
              </div>
              <h3 className="mt-5 font-display text-[17px] font-semibold text-midnight">
                {type.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink/55">{type.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}