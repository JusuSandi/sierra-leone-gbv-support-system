"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, ArrowUpRight, LogIn } from "lucide-react";
import { LanguageToggle } from "@/components/language/LanguageToggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/assistance", label: "SOS / Help" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky inset-x-0 top-0 z-50 border-b border-dawn-gold/15 bg-midnight-deep/95 shadow-[0_1px_0_rgba(245,167,88,0.15)] backdrop-blur-md">
      <nav className="container-page flex h-[76px] items-center justify-between gap-4">
        <Link
          href="/"
          prefetch={false}
          data-no-translate
          className="group flex min-w-0 items-center gap-2.5"
        >
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-dawn-gold/45 bg-mist shadow-[0_2px_14px_rgba(245,167,88,0.24)]">
            <Image
              src="/images/gbv-support-mark.svg"
              alt="Online GBV Support logo"
              width={40}
              height={40}
              unoptimized
              className="h-full w-full object-cover"
            />
          </span>
          <span className="truncate font-display text-[18px] font-semibold tracking-tight text-mist sm:text-[19px]">
            Safe Path
          </span>
        </Link>

        <ul className="hidden min-w-0 items-center gap-5 xl:flex 2xl:gap-8">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                prefetch={false}
                className="whitespace-nowrap text-[14px] font-medium text-mist/75 transition-colors hover:text-dawn-gold 2xl:text-[14.5px]"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <LanguageToggle />
          <Link
            href="/track"
            prefetch={false}
            className="whitespace-nowrap text-[14px] font-medium text-mist/75 transition-colors hover:text-dawn-gold 2xl:text-[14.5px]"
          >
            Track a case
          </Link>
          <Link
            href="/login"
            prefetch={false}
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-[14px] font-medium text-mist/75 transition-colors hover:text-dawn-gold 2xl:text-[14.5px]"
          >
            <LogIn size={15} />
            Officer login
          </Link>
          <Link
            href="/report"
            prefetch={false}
            className="inline-flex items-center gap-1.5 rounded-full bg-dawn-gold px-5 py-2.5 text-[14.5px] font-semibold text-midnight-deep shadow-[0_2px_16px_rgba(245,167,88,0.35)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            Report now
            <ArrowUpRight size={15} strokeWidth={2.5} />
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-3 xl:hidden">
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-mist"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <div
        className={`overflow-hidden bg-midnight-deep/98 backdrop-blur-md transition-[max-height] duration-400 xl:hidden ${
          open ? "max-h-[520px]" : "max-h-0"
        }`}
      >
        <div className="container-page grid grid-cols-1 gap-1 pb-6 pt-2 sm:grid-cols-2">
          <div className="px-3 py-2 sm:col-span-2">
            <LanguageToggle fullWidth />
          </div>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              prefetch={false}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-3 text-[15px] font-medium text-mist/85 hover:bg-white/5"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/track"
            prefetch={false}
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-3 text-[15px] font-medium text-mist/85 hover:bg-white/5"
          >
            Track a case
          </Link>
          <Link
            href="/login"
            prefetch={false}
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-3 text-[15px] font-medium text-mist/85 hover:bg-white/5"
          >
            Officer login
          </Link>
          <Link
            href="/report"
            prefetch={false}
            onClick={() => setOpen(false)}
            className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-dawn-gold px-5 py-3 text-[15px] font-semibold text-midnight-deep sm:col-span-2"
          >
            Report now
            <ArrowUpRight size={16} strokeWidth={2.5} />
          </Link>
        </div>
      </div>
    </header>
  );
}
