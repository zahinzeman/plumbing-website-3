"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import type { HeroData } from "@/lib/cms-types";
import { quoteFormSchema } from "@/lib/validation";

type FieldName = "firstName" | "lastName" | "email" | "service";

export function QuoteFormCard({
  hero,
  serviceOptions,
  defaultService = "",
  turnstileSiteKey,
}: {
  hero: HeroData;
  serviceOptions: string[];
  defaultService?: string;
  turnstileSiteKey?: string;
}) {
  const tabId = useId();
  const renderedAtRef = useRef<number>(0);
  const firstInputRef = useRef<HTMLInputElement>(null);
  const lastInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const serviceSelectRef = useRef<HTMLSelectElement>(null);

  const [customerType, setCustomerType] = useState<"residential" | "commercial">(
    "residential"
  );
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState(defaultService);
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  useEffect(() => {
    renderedAtRef.current = Date.now();
  }, []);

  const validateSingle = (name: FieldName, value: string): string => {
    const candidate = {
      customerType,
      firstName: name === "firstName" ? value : firstName || "Jane",
      lastName: name === "lastName" ? value : lastName || "Smith",
      email: name === "email" ? value : email || "jane@example.com",
      service: name === "service" ? value : service || serviceOptions[0] || "Pipe Installation",
    };
    const parsed = quoteFormSchema.safeParse(candidate);
    if (parsed.success) return "";
    const issue = parsed.error.issues.find((i) => i.path[0] === name);
    return issue?.message ?? "";
  };

  const handleBlur = (name: FieldName, value: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateSingle(name, value) }));
  };

  const handleChange = (name: FieldName, value: string) => {
    if (name === "firstName") setFirstName(value);
    if (name === "lastName") setLastName(value);
    if (name === "email") setEmail(value);
    if (name === "service") setService(value);

    if (touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateSingle(name, value) }));
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      setCustomerType((prev) =>
        prev === "residential" ? "commercial" : "residential"
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const parsed = quoteFormSchema.safeParse({
      customerType,
      firstName,
      lastName,
      email,
      service,
      website: honeypot,
      renderedAt: renderedAtRef.current,
      pageUrl: typeof window !== "undefined" ? window.location.href : "",
      turnstileToken: turnstileToken || undefined,
    });

    if (!parsed.success) {
      const nextErrors: Partial<Record<FieldName, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as FieldName;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setTouched({ firstName: true, lastName: true, email: true, service: true });
      setErrors(nextErrors);

      if (nextErrors.firstName) firstInputRef.current?.focus();
      else if (nextErrors.lastName) lastInputRef.current?.focus();
      else if (nextErrors.email) emailInputRef.current?.focus();
      else if (nextErrors.service) serviceSelectRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setServerError(body.error || hero.errorBannerText);
        return;
      }
      setSubmittedName(firstName.trim());
    } catch {
      setServerError(hero.errorBannerText);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedName(null);
    setFirstName("");
    setLastName("");
    setEmail("");
    setService(defaultService);
    setTouched({});
    setErrors({});
    setServerError(null);
    setTurnstileToken("");
    renderedAtRef.current = Date.now();
  };

  return (
    <div className="w-full max-w-[472px] bg-white rounded-[16px] overflow-hidden shadow-[0_24px_60px_rgba(0,36,84,0.18)] shrink-0">
      {/* Segmented Tabs */}
      <div
        className="grid grid-cols-2 h-12 relative"
        role="tablist"
        aria-label="Customer type"
      >
        {(["residential", "commercial"] as const).map((type) => {
          const active = customerType === type;
          const label =
            type === "residential"
              ? hero.tabResidentialLabel
              : hero.tabCommercialLabel;
          return (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCustomerType(type)}
              onKeyDown={handleTabKeyDown}
              className={`relative z-10 h-12 flex items-center justify-center text-[14px] font-medium transition-colors duration-200 cursor-pointer border-b border-[#EEF1F5] ${
                active ? "text-[#1C6BCF]" : "text-[#8A8A8A] hover:text-[#002454]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`quote-tab-bg-${tabId}`}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 bg-[rgba(28,107,207,0.10)] border-b-2 border-[#1C6BCF] -z-10"
                />
              )}
              {label}
            </button>
          );
        })}
      </div>

      {/* Form Body / Animated Success */}
      <div className="p-[24px_16px_16px]">
        <AnimatePresence mode="wait">
          {submittedName ? (
            <motion.div
              key="success"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center justify-center text-center py-9 px-5 min-h-[290px]"
              aria-live="polite"
            >
              <svg
                className="w-12 h-12 mb-4"
                viewBox="0 0 48 48"
                fill="none"
                aria-hidden="true"
              >
                <motion.circle
                  cx="24"
                  cy="24"
                  r="21"
                  stroke="#1C6BCF"
                  strokeWidth="3"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
                <motion.path
                  d="M15 24.5L21 30.5L33 18.5"
                  stroke="#1C6BCF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, delay: 0.35, ease: "easeOut" }}
                />
              </svg>
              <h3 className="text-[20px] font-bold text-[#002454] mb-2">
                {hero.successHeading.replace("{firstName}", submittedName)}
              </h3>
              <p className="text-[14px] leading-[1.5] text-[#5E6870] max-w-[320px] mb-5">
                {hero.successBody}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="text-[14px] font-bold text-[#1C6BCF] hover:bg-[rgba(28,107,207,0.10)] px-3 py-1.5 rounded-lg transition cursor-pointer"
              >
                {hero.successResetLabel}
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-2.5"
            >
              {serverError && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="rounded-[10px] bg-red-50 border border-[#E5484D]/40 text-[#E5484D] text-[13px] font-medium px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  <span>{serverError}</span>
                  <button
                    type="submit"
                    className="underline font-bold shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Honeypot */}
              <div
                aria-hidden="true"
                className="absolute w-px h-px overflow-hidden -m-px p-0 border-0 [clip:rect(0,0,0,0)]"
              >
                <label htmlFor="hp-website">Website</label>
                <input
                  id="hp-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="one-time-code"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* Row 1: First + Last Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label
                    htmlFor="firstName"
                    className="text-[12px] font-bold text-[#071312] mb-[6px] leading-tight"
                  >
                    {hero.firstNameLabel}
                  </label>
                  <input
                    ref={firstInputRef}
                    id="firstName"
                    name="firstName"
                    type="text"
                    required
                    autoComplete="given-name"
                    placeholder={hero.firstNamePlaceholder}
                    value={firstName}
                    onChange={(e) => handleChange("firstName", e.target.value)}
                    onBlur={(e) => handleBlur("firstName", e.target.value)}
                    aria-invalid={Boolean(errors.firstName)}
                    aria-describedby={errors.firstName ? "err-firstName" : undefined}
                    className={`h-12 px-3 rounded-[10px] bg-[rgba(28,107,207,0.10)] text-[14px] leading-[1.2em] text-[#002454] caret-[#002454] placeholder:text-[#8A8A8A] border transition-all duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-[rgba(28,107,207,0.18)] ${
                      errors.firstName
                        ? "border-[#E5484D]"
                        : "border-transparent focus:border-[#1C6BCF]"
                    }`}
                  />
                  <AnimatePresence>
                    {errors.firstName && (
                      <motion.p
                        id="err-firstName"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-[12px] text-[#E5484D] mt-1 overflow-hidden"
                      >
                        {errors.firstName}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex flex-col">
                  <label
                    htmlFor="lastName"
                    className="text-[12px] font-bold text-[#071312] mb-[6px] leading-tight"
                  >
                    {hero.lastNameLabel}
                  </label>
                  <input
                    ref={lastInputRef}
                    id="lastName"
                    name="lastName"
                    type="text"
                    required
                    autoComplete="family-name"
                    placeholder={hero.lastNamePlaceholder}
                    value={lastName}
                    onChange={(e) => handleChange("lastName", e.target.value)}
                    onBlur={(e) => handleBlur("lastName", e.target.value)}
                    aria-invalid={Boolean(errors.lastName)}
                    aria-describedby={errors.lastName ? "err-lastName" : undefined}
                    className={`h-12 px-3 rounded-[10px] bg-[rgba(28,107,207,0.10)] text-[14px] leading-[1.2em] text-[#002454] caret-[#002454] placeholder:text-[#8A8A8A] border transition-all duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-[rgba(28,107,207,0.18)] ${
                      errors.lastName
                        ? "border-[#E5484D]"
                        : "border-transparent focus:border-[#1C6BCF]"
                    }`}
                  />
                  <AnimatePresence>
                    {errors.lastName && (
                      <motion.p
                        id="err-lastName"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-[12px] text-[#E5484D] mt-1 overflow-hidden"
                      >
                        {errors.lastName}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Row 2: Email */}
              <div className="flex flex-col">
                <label
                  htmlFor="email"
                  className="text-[12px] font-bold text-[#071312] mb-[6px] leading-tight"
                >
                  {hero.emailLabel}
                </label>
                <input
                  ref={emailInputRef}
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  required
                  autoComplete="email"
                  placeholder={hero.emailPlaceholder}
                  value={email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  onBlur={(e) => handleBlur("email", e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "err-email" : undefined}
                  className={`h-12 px-3 rounded-[10px] bg-[rgba(28,107,207,0.10)] text-[14px] leading-[1.2em] text-[#002454] caret-[#002454] placeholder:text-[#8A8A8A] border transition-all duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-[rgba(28,107,207,0.18)] ${
                    errors.email
                      ? "border-[#E5484D]"
                      : "border-transparent focus:border-[#1C6BCF]"
                  }`}
                />
                <AnimatePresence>
                  {errors.email && (
                    <motion.p
                      id="err-email"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-[12px] text-[#E5484D] mt-1 overflow-hidden"
                    >
                      {errors.email}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Row 3: Service */}
              <div className="flex flex-col">
                <label
                  htmlFor="service"
                  className="text-[12px] font-bold text-[#071312] mb-[6px] leading-tight"
                >
                  {hero.serviceLabel}
                </label>
                <div className="relative">
                  <select
                    ref={serviceSelectRef}
                    id="service"
                    name="service"
                    required
                    value={service}
                    onChange={(e) => handleChange("service", e.target.value)}
                    onBlur={(e) => handleBlur("service", e.target.value)}
                    aria-invalid={Boolean(errors.service)}
                    aria-describedby={errors.service ? "err-service" : undefined}
                    className={`w-full h-12 pl-3 pr-9 rounded-[10px] bg-[rgba(28,107,207,0.10)] appearance-none text-[14px] leading-[1.2em] border transition-all duration-200 outline-none cursor-pointer focus-visible:ring-[3px] focus-visible:ring-[rgba(28,107,207,0.18)] ${
                      service ? "text-[#002454]" : "text-[#8A8A8A]"
                    } ${
                      errors.service
                        ? "border-[#E5484D]"
                        : "border-transparent focus:border-[#1C6BCF]"
                    }`}
                  >
                    <option value="" disabled>
                      {hero.servicePlaceholder}
                    </option>
                    {serviceOptions.map((opt) => (
                      <option key={opt} value={opt} className="text-black">
                        {opt}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M 3.5 6 L 8 10.5 L 12.5 6"
                      stroke="#999999"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <AnimatePresence>
                  {errors.service && (
                    <motion.p
                      id="err-service"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-[12px] text-[#E5484D] mt-1 overflow-hidden"
                    >
                      {errors.service}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {turnstileSiteKey && (
                <div
                  className="cf-turnstile"
                  data-sitekey={turnstileSiteKey}
                />
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 mt-1 bg-[#1C6BCF] hover:bg-[#02449C] active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed text-white text-[16px] font-bold rounded-[10px] transition-all duration-200 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? "Sending…" : hero.submitLabel}</span>
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
