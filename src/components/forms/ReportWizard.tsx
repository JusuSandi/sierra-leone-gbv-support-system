"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { saveCase } from "@/lib/case-store";
import { ProgressSteps } from "./report/ProgressSteps";
import { StepWelcome } from "./report/StepWelcome";
import { StepIncident } from "./report/StepIncident";
import { StepAboutSurvivor } from "./report/StepAboutSurvivor";
import { StepSupport } from "./report/StepSupport";
import { StepReview } from "./report/StepReview";
import { StepSuccess } from "./report/StepSuccess";
import { initialReportData, type ReportFormData } from "./report/types";

const ease = [0.16, 1, 0.3, 1] as const;

function canAdvance(step: number, data: ReportFormData) {
  switch (step) {
    case 1:
      return data.incidentTypes.length > 0;
    case 3:
      return data.supportNeeded.length > 0 && data.urgency !== "";
    default:
      return true;
  }
}

export function ReportWizard() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<ReportFormData>(initialReportData);
  const [submitting, setSubmitting] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [direction, setDirection] = useState(1);

  const update = (patch: Partial<ReportFormData>) =>
    setData((current) => ({ ...current, ...patch }));

  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
    setSubmitError("");
    window.scrollTo({
      top: window.scrollY,
      behavior: "instant" as ScrollBehavior,
    });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError("");

    try {
      const saved = await saveCase(data);
      setCode(saved.code);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We could not submit this report right now. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (code) {
    return (
      <div className="mx-auto max-w-[640px] rounded-[28px] border border-ink/8 bg-white p-8 sm:p-12">
        <StepSuccess code={code} />
      </div>
    );
  }

  const stepBody = [
    <StepWelcome key="welcome" onStart={() => goTo(1)} />,
    <StepIncident key="incident" data={data} update={update} />,
    <StepAboutSurvivor key="about" data={data} update={update} />,
    <StepSupport key="support" data={data} update={update} />,
    <StepReview
      key="review"
      data={data}
      update={update}
      onSubmit={handleSubmit}
      submitting={submitting}
    />,
  ][step];

  return (
    <div className="mx-auto max-w-[760px] rounded-[28px] border border-ink/8 bg-white p-8 sm:p-12">
      {step > 0 && <ProgressSteps current={step - 1} />}

      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -24 }}
            transition={{ duration: 0.4, ease }}
          >
            {stepBody}
            {submitError && (
              <p className="mt-5 rounded-xl border border-alert/20 bg-alert/8 px-4 py-3 text-[13px] text-alert">
                {submitError}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {step > 0 && (
        <div className="mt-12 flex items-center justify-between border-t border-ink/8 pt-7">
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            className="inline-flex items-center gap-2 text-[14px] font-medium text-ink/55 transition-colors hover:text-ink"
          >
            <ArrowLeft size={16} />
            Back
          </button>
          {step < 4 && (
            <button
              type="button"
              disabled={!canAdvance(step, data)}
              onClick={() => goTo(step + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-midnight px-6 py-3 text-[14px] font-semibold text-mist transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:scale-100"
            >
              Continue
              <ArrowRight size={15} strokeWidth={2.5} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
