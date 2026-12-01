"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { ChooseUsData } from "@/lib/cms-types";
import { BadgeCheckIcon, StatIcon } from "./Icons";
import { CountUpNumber, Reveal } from "./MotionHelpers";
import { EditableText, useVisualEdit } from "./VisualEditContext";

export function ChooseUsSection({
  chooseUs: initialChooseUs,
}: {
  chooseUs: ChooseUsData;
}) {
  const ctx = useVisualEdit();
  const chooseUs = ctx?.sections.choose_us ?? initialChooseUs;
  const prefersReduced = useReducedMotion();

  const handleContactClick = () => {
    setTimeout(() => {
      const el = document.getElementById("firstName");
      if (el) el.focus({ preventScroll: true });
    }, 450);
  };

  return (
    <section id="about" className="bg-white py-20 px-5 md:py-[120px] md:px-6">
      <div className="max-w-[1072px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-12 min-h-[660px]">
        <Reveal className="w-full lg:max-w-[472px]">
          <EditableText
            section="choose_us"
            field="heading"
            as="h2"
            className="text-[30px] leading-[1.12] tracking-[-0.9px] md:text-[40px] md:leading-[42px] md:tracking-[-1.2px] font-bold text-[#071312]"
          />
          <EditableText
            section="choose_us"
            field="paragraph"
            as="p"
            className="mt-6 text-[16px] leading-[22.4px] text-[#5E6870] max-w-[400px]"
          />

          <ul className="mt-6 flex flex-col gap-2 list-none">
            {chooseUs.checklist.map((item, idx) => (
              <li
                key={`${item}-${idx}`}
                className="flex items-center gap-2.5 text-[16px] font-bold text-[#002454] leading-[1.4]"
              >
                <BadgeCheckIcon className="w-6 h-6 text-[#1C6BCF] shrink-0" />
                {ctx?.editMode ? (
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const next = [...chooseUs.checklist];
                      next[idx] = e.currentTarget.textContent ?? item;
                      ctx.updateField("choose_us", "checklist", next);
                    }}
                    className="outline-dashed outline-2 outline-amber-400/80 rounded px-1"
                  >
                    {item}
                  </span>
                ) : (
                  <span>{item}</span>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <Link
              href={chooseUs.buttonHref || "/#home"}
              onClick={handleContactClick}
              className="inline-flex items-center justify-center bg-[#1C6BCF] hover:bg-[#02449C] active:scale-[0.98] text-white text-[14px] font-bold leading-none px-[18px] py-3 min-w-[110px] h-[44px] rounded-[10px] transition-all duration-200"
            >
              <EditableText section="choose_us" field="buttonLabel" as="span" />
            </Link>
          </div>
        </Reveal>

        <Reveal
          delay={0.08}
          className="relative w-full max-w-[529px] mt-14 lg:mt-0 shrink-0"
        >
          <div className="relative w-full h-[460px] md:h-[660px] rounded-[32px] overflow-hidden bg-[#E8EDF4]">
            <Image
              src={chooseUs.photo}
              alt={chooseUs.photoAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 529px"
              className="object-cover"
              style={{ objectPosition: chooseUs.photoFocalPoint || "50% 20%" }}
            />
            {ctx?.editMode && (
              <button
                type="button"
                onClick={() =>
                  ctx.openMediaPicker((url, alt, focal) => {
                    ctx.updateField("choose_us", "photo", url);
                    if (alt) ctx.updateField("choose_us", "photoAlt", alt);
                    if (focal) ctx.updateField("choose_us", "photoFocalPoint", focal);
                  })
                }
                className="absolute top-4 right-4 z-20 rounded-lg bg-[#002454]/90 text-white text-xs font-bold px-3 py-1.5 border border-white/25 hover:bg-[#1C6BCF] transition cursor-pointer"
              >
                Replace photo
              </button>
            )}
          </div>

          {/* Top-right floating stat card */}
          <motion.div
            animate={prefersReduced ? undefined : { y: [-6, 6, -6] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-10 -right-2 md:-top-[76px] md:-right-[25px] w-[158px] h-[172px] md:w-[197px] md:h-[214px] bg-white rounded-[16px] p-4 md:p-6 shadow-[0_0_0_6px_#E6F0FC,0_18px_40px_rgba(0,36,84,0.08)] flex flex-col justify-between z-10"
          >
            <StatIcon
              name={chooseUs.stat1.icon}
              className="w-10 h-10 md:w-12 md:h-12 text-[#1C6BCF]"
            />
            <div>
              <div className="text-[48px] md:text-[70px] leading-none font-bold text-[#1C6BCF] tracking-[-2px]">
                <CountUpNumber
                  target={chooseUs.stat1.numericValue}
                  suffix={chooseUs.stat1.suffix}
                  fallback={chooseUs.stat1.value}
                />
              </div>
              <div className="text-[13px] md:text-[14px] leading-[1.3] font-bold text-[#002454] mt-1.5">
                {chooseUs.stat1.label}
              </div>
            </div>
          </motion.div>

          {/* Bottom-left floating stat card (offset 2s) */}
          <motion.div
            animate={prefersReduced ? undefined : { y: [-6, 6, -6] }}
            transition={{
              duration: 4,
              delay: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -bottom-6 -left-2 md:-bottom-[30px] md:-left-[88px] w-[158px] h-[172px] md:w-[197px] md:h-[214px] bg-white rounded-[16px] p-4 md:p-6 shadow-[0_0_0_6px_#E6F0FC,0_18px_40px_rgba(0,36,84,0.08)] flex flex-col justify-between z-10"
          >
            <StatIcon
              name={chooseUs.stat2.icon}
              className="w-10 h-10 md:w-12 md:h-12 text-[#1C6BCF]"
            />
            <div>
              <div className="text-[48px] md:text-[70px] leading-none font-bold text-[#1C6BCF] tracking-[-2px]">
                <CountUpNumber
                  target={chooseUs.stat2.numericValue}
                  suffix={chooseUs.stat2.suffix}
                  fallback={chooseUs.stat2.value}
                />
              </div>
              <div className="text-[13px] md:text-[14px] leading-[1.3] font-bold text-[#002454] mt-1.5">
                {chooseUs.stat2.label}
              </div>
            </div>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}
