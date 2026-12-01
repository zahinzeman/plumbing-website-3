"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ImagePlus } from "lucide-react";
import type { ServiceItem } from "@/lib/cms-types";
import { EASE_CALM } from "./MotionHelpers";
import { QuoteFormCard } from "./QuoteFormCard";
import { TrustBadge } from "./TrustBadge";
import { EditableText, useVisualEdit } from "./VisualEditContext";

export function HeroSection({
  services,
  turnstileSiteKey,
}: {
  services: ServiceItem[];
  turnstileSiteKey?: string;
}) {
  const ctx = useVisualEdit();
  const prefersReduced = useReducedMotion();
  if (!ctx) return null;

  const { sections, editMode, updateField, openMediaPicker } = ctx;
  const hero = sections.hero;
  const site = sections.site_settings;
  const darkness = Math.min(60, Math.max(0, hero.darknessOverlay ?? 0));

  return (
    <section
      id="home"
      className="relative w-full min-h-[760px] lg:h-screen flex items-center overflow-hidden bg-[#0F233A] px-5 pt-[120px] pb-10 md:px-6 lg:pt-[112px] lg:pb-12"
    >
      {/* Background Image (NO blue gradient overlay per client spec) */}
      <motion.div
        className="absolute inset-0 z-0 overflow-hidden"
        initial={prefersReduced ? false : { scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.4, ease: EASE_CALM }}
      >
        <Image
          src={hero.backgroundImage}
          alt={hero.backgroundAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: hero.backgroundFocalPoint || "50% 50%" }}
        />
      </motion.div>

      {/* Optional neutral black darkness layer (0-60% from CMS, default 0%) */}
      {darkness > 0 && (
        <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{ backgroundColor: `rgba(0, 0, 0, ${darkness / 100})` }}
        />
      )}

      {editMode && (
        <button
          type="button"
          onClick={() =>
            openMediaPicker((url, alt, focal) => {
              updateField("hero", "backgroundImage", url);
              if (alt) updateField("hero", "backgroundAlt", alt);
              if (focal) updateField("hero", "backgroundFocalPoint", focal);
            })
          }
          className="absolute top-24 right-6 z-30 inline-flex items-center gap-2 rounded-lg bg-white/95 text-[#002454] px-3 py-2 text-xs font-bold shadow-lg hover:bg-white cursor-pointer"
        >
          <ImagePlus className="w-4 h-4 text-[#1C6BCF]" />
          Replace hero image
        </button>
      )}

      <div className="relative z-[2] w-full max-w-[1072px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-10 max-[1199px]:max-w-[640px]">
        {/* Left Column */}
        <div className="w-full lg:max-w-[472px]">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE_CALM }}
          >
            <TrustBadge
              href={site.trustpilotUrl}
              avatars={site.trustpilotAvatars}
              text={hero.badgeText}
              withShadow
            />
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE_CALM }}
          >
            <EditableText
              section="hero"
              field="heading"
              as="h1"
              className="mt-4 text-[36px] leading-[1] tracking-[-1.44px] md:text-[40px] md:tracking-[-1.6px] lg:text-[48px] lg:leading-[0.96] lg:tracking-[-1.92px] font-bold text-white lg:max-w-[472px] [text-shadow:0_2px_16px_rgba(0,0,0,0.35)]"
            />
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: EASE_CALM }}
          >
            <EditableText
              section="hero"
              field="paragraph"
              as="p"
              className="mt-4 text-[16px] leading-[22.4px] font-normal text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.35)]"
            />
          </motion.div>
        </div>

        {/* Right Column: Quote Form Card */}
        <motion.div
          className="w-full lg:w-[472px] shrink-0"
          initial={prefersReduced ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: EASE_CALM }}
        >
          <QuoteFormCard
            hero={hero}
            serviceOptions={services.map((s) => s.title)}
            turnstileSiteKey={
              site.turnstileEnabled ? turnstileSiteKey : undefined
            }
          />
        </motion.div>
      </div>
    </section>
  );
}
