import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-midnight-deep pt-20">
      <div className="container-page">
        <div className="mb-16 flex flex-col gap-4 rounded-2xl border border-alert/30 bg-alert/10 p-6 sm:flex-row sm:items-center">
          <ShieldAlert size={22} className="shrink-0 text-alert" />
          <p className="text-[13.5px] leading-relaxed text-mist/75">
            If someone else uses this device, remember to clear your browser
            history after visiting, or use the{" "}
            <span className="font-semibold text-mist">Quick Exit</span> button
            at the top of any page to leave instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-12 pb-16 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <span className="font-display text-[24px] font-semibold text-mist">
              Safe&nbsp;Path
            </span>
            <p className="mt-4 text-[13.5px] leading-relaxed text-mist/50">
              A free, confidential platform helping survivors of gender-based
              violence in Sierra Leone report incidents, track their case, and
              reach real support without repeating their story.
            </p>
          </div>

          <div>
            <p className="eyebrow mb-5">Platform</p>
            <ul className="space-y-3 text-[14px] text-mist/60">
              <li>
                <Link href="/report" className="hover:text-dawn-gold">
                  Report a case
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-dawn-gold">
                  Track a case
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-dawn-gold">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/assistance" className="hover:text-dawn-gold">
                  SOS and support locator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-5">About</p>
            <ul className="space-y-3 text-[14px] text-mist/60">
              <li>
                <Link href="/about" className="hover:text-dawn-gold">
                  Our mission
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-dawn-gold">
                  Contact us
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-dawn-gold">
                  Case officer login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-5">Emergency</p>
            <ul className="space-y-3 text-[14px] text-mist/60">
              <li>
                Police emergency:{" "}
                <a
                  href="tel:117"
                  className="font-semibold text-mist hover:text-dawn-gold"
                >
                  117
                </a>
              </li>
              <li>
                Ambulance emergency:{" "}
                <a
                  href="tel:116"
                  className="font-semibold text-mist hover:text-dawn-gold"
                >
                  116
                </a>
              </li>
              <li>
                Fire emergency:{" "}
                <a
                  href="tel:118"
                  className="font-semibold text-mist hover:text-dawn-gold"
                >
                  118
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-6 border-t border-white/8 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-mist/35">
            Aligned with UN SDG 5 (Gender Equality), SDG 16 (Peace, Justice
            &amp; Strong Institutions), and AU Agenda 2063, Aspiration 6.
          </p>
          <p className="text-[12px] text-mist/35">
            Copyright {new Date().getFullYear()} Safe Path Sierra Leone. Built for
            survivors, with survivors.
          </p>
        </div>
      </div>
    </footer>
  );
}
