"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { CtaData, SiteSettings } from "@/lib/cms-types";
import { HeadsetIcon } from "./Icons";
import { EASE_CALM, Reveal } from "./MotionHelpers";
import { EditableText, useVisualEdit } from "./VisualEditContext";

export function CtaSection({
  cta: initialCta,
  site,
}: {
  cta: CtaData;
  site: SiteSettings;
}) {
  const ctx = useVisualEdit();
  const cta = ctx?.sections.cta ?? initialCta;
  const prefersReduced = useReducedMotion();

  const overlayAlpha = Math.min(Math.max(cta.overlayOpacity ?? 90, 0), 100) / 100;

  const handleQuoteFocus = () => {
    setTimeout(() => {
      const el = document.getElementById("firstName");
      if (el) el.focus({ preventScroll: true });
    }, 450);
  };

  return (
    <section
      id="cta"
      className="relative w-full min-h-[449px] overflow-hidden flex items-center py-16 px-5 md:px-16"
    >
      <Image
        src={cta.backgroundPhoto}
        alt={cta.backgroundPhotoAlt || ""}
        fill
        sizes="100vw"
        className="object-cover z-0"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1]"
        style={{ backgroundColor: `rgba(28, 107, 207, ${overlayAlpha})` }}
      />

      {ctx?.editMode && (
        <div className="absolute top-4 right-4 z-30 flex gap-2">
          <button
            type="button"
            onClick={() =>
              ctx.openMediaPicker((url, alt) => {
                ctx.updateField("cta", "backgroundPhoto", url);
                if (alt) ctx.updateField("cta", "backgroundPhotoAlt", alt);
              })
            }
            className="rounded-lg bg-[#002454]/90 text-white text-xs font-bold px-3 py-1.5 border border-white/25 hover:bg-[#1C6BCF] transition cursor-pointer"
          >
            Replace CTA bg
          </button>
          <button
            type="button"
            onClick={() =>
              ctx.openMediaPicker((url, alt) => {
                ctx.updateField("cta", "cutoutFigure", url);
                if (alt) ctx.updateField("cta", "cutoutFigureAlt", alt);
              })
            }
            className="rounded-lg bg-[#002454]/90 text-white text-xs font-bold px-3 py-1.5 border border-white/25 hover:bg-[#1C6BCF] transition cursor-pointer"
          >
            Replace figure
          </button>
        </div>
      )}

      <div className="relative z-[2] max-w-[1072px] w-full mx-auto flex items-center justify-end min-h-[321px]">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: EASE_CALM }}
          className="hidden md:block absolute left-0 lg:left-[9px] -bottom-16 w-[240px] lg:w-[372px] h-[250px] lg:h-[389px] pointer-events-none max-[1199px]:opacity-35"
        >
          <Image
            src={cta.cutoutFigure}
            alt={cta.cutoutFigureAlt}
            fill
            sizes="372px"
            className="object-contain object-bottom"
          />
        </motion.div>

        <Reveal className="w-full max-w-[611px] text-white">
          <h2 className="text-[30px] leading-[1.12] tracking-[-0.9px] md:text-[40px] md:leading-[42px] md:tracking-[-1.2px] font-bold text-white">
            <EditableText section="cta" field="headingLine1" as="span" />
            <br />
            <EditableText section="cta" field="headingLine2" as="span" />
          </h2>
          <EditableText
            section="cta"
            field="paragraph"
            as="p"
            className="mt-4 text-[16px] leading-[22.4px] text-white/95 max-w-[400px]"
          />

          <div className="mt-8 flex flex-col md:flex-row md:items-center gap-4">
            <a
              href={`tel:${site.phoneTel}`}
              className="w-full md:w-[228px] h-[74px] border border-white/35 hover:bg-white/10 rounded-[16px] p-4 flex items-center gap-3 text-white transition-colors duration-200"
            >
              <HeadsetIcon className="w-6 h-6 shrink-0 text-white" />
              <div>
                <EditableText
                  section="cta"
                  field="callLabel"
                  as="div"
                  className="text-[14px] leading-[1.2] text-white/90"
                />
                <div className="text-[18px] md:text-[20px] font-bold leading-[1.25] whitespace-nowrap">
                  {site.phoneDisplay}
                </div>
              </div>
            </a>

            <span className="text-[14px] text-white font-medium text-center">
              Or
            </span>

            <Link
              href={cta.secondaryButtonHref || "/#home"}
              onClick={handleQuoteFocus}
              className="w-full md:w-[228px] h-[74px] bg-[#B8D7FF] hover:bg-[#A3CBFF] text-[#1C6BCF] rounded-[10px] text-[14px] font-bold inline-flex items-center justify-center transition-colors duration-200"
            >
              <EditableText
                section="cta"
                field="secondaryButtonLabel"
                as="span"
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
