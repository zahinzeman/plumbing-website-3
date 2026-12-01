"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { FaqItem, FaqSectionData } from "@/lib/cms-types";
import { ArrowRightIcon } from "./Icons";
import { EASE_CALM, Reveal } from "./MotionHelpers";
import { EditableText } from "./VisualEditContext";

export function FaqSection({
  section,
  faqs,
}: {
  section: FaqSectionData;
  faqs: FaqItem[];
}) {
  const prefersReduced = useReducedMotion();
  const [openIds, setOpenIds] = useState<Set<string>>(() => {
    const defaults = faqs.filter((f) => f.open_by_default).map((f) => f.id);
    if (defaults.length === 0 && faqs[0]) defaults.push(faqs[0].id);
    return new Set(defaults);
  });

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleContactClick = () => {
    setTimeout(() => {
      const el = document.getElementById("firstName");
      if (el) el.focus({ preventScroll: true });
    }, 450);
  };

  return (
    <section id="faq" className="bg-white py-[72px] px-5 md:py-[100px] md:px-6">
      <div className="max-w-[1072px] mx-auto flex flex-col lg:flex-row items-start justify-between gap-12">
        <Reveal className="w-full lg:max-w-[515px] lg:sticky lg:top-[120px]">
          <EditableText
            section="faq_section"
            field="heading"
            as="h2"
            className="text-[30px] leading-[1.12] tracking-[-0.9px] md:text-[40px] md:leading-[42px] md:tracking-[-1.2px] font-bold text-[#071312]"
          />
          <EditableText
            section="faq_section"
            field="paragraph"
            as="p"
            className="mt-5 text-[16px] leading-[22.4px] text-[#5E6870] max-w-[400px]"
          />
          <Link
            href={section.buttonHref || "/#home"}
            onClick={handleContactClick}
            className="group mt-7 inline-flex items-center justify-center gap-2 bg-[#B8D7FF] hover:bg-[#A3CBFF] text-[#1C6BCF] text-[14px] font-bold leading-none h-[44px] min-w-[134px] px-[18px] py-3 rounded-[10px] transition-colors duration-200"
          >
            <EditableText section="faq_section" field="buttonLabel" as="span" />
            <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
          </Link>
        </Reveal>

        <Reveal delay={0.08} className="w-full lg:max-w-[480px] flex flex-col gap-3">
          {faqs.map((item) => {
            const isOpen = openIds.has(item.id);
            return (
              <div
                key={item.id}
                className="bg-white border border-[#E3E8EF] hover:border-[#1C6BCF]/40 rounded-[12px] overflow-hidden transition-colors duration-200"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="w-full px-[18px] py-4 flex items-center justify-between gap-4 text-left cursor-pointer text-[16px] leading-[19.2px] font-bold text-[#002454]"
                >
                  <span>{item.question}</span>
                  <svg
                    className={`w-4 h-4 text-[#1C6BCF] shrink-0 transition-transform duration-250 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {isOpen ? (
                      <>
                        <path d="M12 5v14" />
                        <path d="M5 12h14" />
                      </>
                    ) : (
                      <path d="M6 9l6 6 6-6" />
                    )}
                  </svg>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      initial={
                        prefersReduced
                          ? false
                          : { height: 0, opacity: 0 }
                      }
                      animate={{ height: "auto", opacity: 1 }}
                      exit={
                        prefersReduced
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={{ duration: 0.35, ease: EASE_CALM }}
                      className="overflow-hidden"
                    >
                      <div className="px-[18px] pb-[18px] text-[14px] leading-[21px] font-medium text-[#5E6870]">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
