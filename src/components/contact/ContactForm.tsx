"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { saveQuery } from "@/lib/query-store";

const categories = [
  { value: "general", label: "General inquiry" },
  { value: "partnership", label: "Partnership or NGO collaboration" },
  { value: "media", label: "Media and press" },
  { value: "feedback", label: "Feedback on the platform" },
  { value: "technical", label: "Technical issue" },
];

interface FormState {
  name: string;
  email: string;
  organization: string;
  category: string;
  message: string;
}

const emptyState: FormState = {
  name: "",
  email: "",
  organization: "",
  category: "general",
  message: "",
};

const NAME_MAX_LENGTH = 80;
const EMAIL_MAX_LENGTH = 254;
const ORGANIZATION_MAX_LENGTH = 120;
const MESSAGE_MIN_LENGTH = 20;
const MESSAGE_MAX_LENGTH = 2000;

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function ContactForm() {
  const [form, setForm] = useState<FormState>(emptyState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const update = (patch: Partial<FormState>) => {
    setSubmitError("");
    setForm((current) => ({ ...current, ...patch }));
  };

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) next.name = "Please tell us your name.";
    else if (form.name.trim().length > NAME_MAX_LENGTH) next.name = "Name must be 80 characters or fewer.";
    if (!form.email.trim()) next.email = "An email address is needed to reply.";
    else if (!validateEmail(form.email)) next.email = "That email address does not look right.";
    else if (form.email.trim().length > EMAIL_MAX_LENGTH) next.email = "Email must be 254 characters or fewer.";
    if (form.organization.trim().length > ORGANIZATION_MAX_LENGTH) {
      next.organization = "Organization must be 120 characters or fewer.";
    }
    if (form.message.trim().length < MESSAGE_MIN_LENGTH) {
      next.message = "Please share a little more detail, at least 20 characters.";
    } else if (form.message.trim().length > MESSAGE_MAX_LENGTH) {
      next.message = "Message must be 2000 characters or fewer.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      await saveQuery({
        name: form.name,
        email: form.email,
        organization: form.organization,
        category: form.category,
        message: form.message,
      });
      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We could not send your message right now. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center rounded-[28px] border border-ink/8 bg-white p-12 text-center"
      >
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-safe-teal/12"
        >
          <Check size={24} className="text-safe-teal-deep" strokeWidth={2} />
        </motion.div>
        <h3 className="mt-6 font-display text-[22px] font-semibold text-midnight">
          Your message has been sent.
        </h3>
        <p className="mt-3 max-w-95 text-[14px] leading-relaxed text-ink/55">
          Thank you for reaching out. Our team typically replies within two business days.
        </p>
        <button
          type="button"
          onClick={() => {
            setForm(emptyState);
            setSubmitted(false);
            setSubmitError("");
          }}
          className="mt-7 text-[13.5px] font-semibold text-dawn-coral underline underline-offset-4"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[28px] border border-ink/8 bg-white p-8 sm:p-10"
    >
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-[13.5px] font-semibold text-midnight">
            Your name
          </label>
          <input
            id="name"
            type="text"
            value={form.name}
            onChange={(event) => update({ name: event.target.value })}
            maxLength={NAME_MAX_LENGTH}
            className="mt-2.5 w-full rounded-xl border border-ink/12 bg-white px-4 py-3.5 text-[14.5px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
            placeholder="Jane Doe"
          />
          <FieldError message={errors.name} />
        </div>

        <div>
          <label htmlFor="email" className="text-[13.5px] font-semibold text-midnight">
            Email address
          </label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => update({ email: event.target.value })}
            maxLength={EMAIL_MAX_LENGTH}
            className="mt-2.5 w-full rounded-xl border border-ink/12 bg-white px-4 py-3.5 text-[14.5px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
            placeholder="jane@example.com"
          />
          <FieldError message={errors.email} />
        </div>
      </div>

      <div className="mt-6">
        <label htmlFor="organization" className="text-[13.5px] font-semibold text-midnight">
          Organization, if applicable
        </label>
        <input
          id="organization"
          type="text"
          value={form.organization}
          onChange={(event) => update({ organization: event.target.value })}
          maxLength={ORGANIZATION_MAX_LENGTH}
          className="mt-2.5 w-full rounded-xl border border-ink/12 bg-white px-4 py-3.5 text-[14.5px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
          placeholder="Optional"
        />
        <FieldError message={errors.organization} />
      </div>

      <div className="mt-8">
        <p className="text-[13.5px] font-semibold text-midnight">What is this about</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {categories.map((category) => (
            <button
              key={category.value}
              type="button"
              onClick={() => update({ category: category.value })}
              className={`rounded-full border px-4 py-2 text-[13px] font-medium transition-colors duration-200 ${
                form.category === category.value
                  ? "border-dawn-gold bg-dawn-gold text-midnight-deep"
                  : "border-ink/12 bg-white text-ink/60 hover:border-ink/25"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <label htmlFor="message" className="text-[13.5px] font-semibold text-midnight">
          Message
        </label>
        <textarea
          id="message"
          rows={6}
          value={form.message}
          onChange={(event) => update({ message: event.target.value })}
          minLength={MESSAGE_MIN_LENGTH}
          maxLength={MESSAGE_MAX_LENGTH}
          className="mt-2.5 w-full rounded-2xl border border-ink/12 bg-white px-5 py-4 text-[14.5px] leading-relaxed text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
          placeholder="Tell us what you would like to discuss."
        />
        <p className="mt-2 text-right text-[12px] text-ink/35">
          {form.message.length}/{MESSAGE_MAX_LENGTH} characters
        </p>
        <FieldError message={errors.message} />
      </div>

      {submitError && (
        <p className="mt-6 flex items-center gap-2 rounded-xl border border-alert/20 bg-alert/8 px-4 py-3 text-[13px] text-alert">
          <AlertCircle size={14} />
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-midnight px-7 py-4 text-[15px] font-semibold text-mist transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 size={17} className="animate-spin" />
            Sending
          </>
        ) : (
          "Send message"
        )}
      </button>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-2 flex items-center gap-1.5 overflow-hidden text-[12.5px] text-alert"
        >
          <AlertCircle size={13} />
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
