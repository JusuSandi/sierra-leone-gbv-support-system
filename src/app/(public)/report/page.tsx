import { ReportWizard } from "@/components/forms/ReportWizard";

export default function ReportPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-horizon">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] overflow-hidden">
          <svg
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            className="absolute bottom-0 h-full w-full"
          >
            <path
              d="M0,200 C220,150 380,190 560,150 C720,115 880,170 1060,140 C1220,115 1320,160 1440,135 L1440,260 L0,260 Z"
              fill="#0B0E28"
              opacity="0.9"
            />
          </svg>
        </div>
        <div className="container-page relative py-16 sm:py-20">
          <p className="mb-5 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            Anonymous report
          </p>
          <h1 className="text-balance max-w-[640px] font-display text-[32px] font-semibold leading-[1.12] text-mist sm:text-[44px]">
            A private space to say{" "}
            <span className="italic font-medium text-dawn-gold">
              what happened.
            </span>
          </h1>
          <p className="mt-5 max-w-130 text-[15px] leading-relaxed text-mist/70">
            No name, no phone number, no office visit. Answer at your own pace,
            and receive a private tracking code at the end that belongs only to
            you.
          </p>
        </div>
        <div className="horizon-rule" />
      </section>

      <section className="bg-mist py-16 sm:py-20">
        <div className="container-page">
          <ReportWizard />
        </div>
      </section>
    </>
  );
}
