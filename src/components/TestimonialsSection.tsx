"use client";

import React from "react";
import Image from "next/image";
import type { TestimonialItem, TestimonialsSectionData } from "@/lib/cms-types";
import { Reveal } from "./MotionHelpers";
import { EditableText, useVisualEdit } from "./VisualEditContext";

function TestimonialCard({ item }: { item: TestimonialItem }) {
  const stars = "★".repeat(Math.min(5, Math.max(1, item.stars || 5)));

  return (
    <article className="w-[300px] md:w-[341px] h-[208px] bg-white border border-[#E9EDF2] rounded-[14px] p-[18px] flex flex-col justify-between shrink-0">
      <div>
        <div
          className="text-[#F0B429] text-[14px] tracking-[2px] leading-none"
          aria-label={`${item.stars || 5} out of 5 stars`}
        >
          {stars}
        </div>
        <p className="mt-2.5 text-[14px] leading-[21px] font-medium text-[#5E6870] line-clamp-4">
          {item.quote}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative w-11 h-11 rounded-full overflow-hidden bg-[#E8EDF4] shrink-0">
          {item.avatar && (
            <Image
              src={item.avatar}
              alt={item.name}
              fill
              sizes="44px"
              className="object-cover"
            />
          )}
        </div>
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-[#071312] leading-[1.3] truncate">
            {item.name}
          </div>
          <div className="text-[12px] text-[#8A8A8A] leading-[1.3] truncate">
            {item.source}
          </div>
        </div>
      </div>
    </article>
  );
}

export function TestimonialsSection({
  section: initialSection,
  testimonials,
}: {
  section: TestimonialsSectionData;
  testimonials: TestimonialItem[];
}) {
  const ctx = useVisualEdit();
  const section = ctx?.sections.testimonials_section ?? initialSection;

  const row1 = testimonials.filter((t) => t.row_number === 1);
  const row2 = testimonials.filter((t) => t.row_number === 2);

  const row1Loop = [...row1, ...row1, ...row1, ...row1];
  const row2Loop = [...row2, ...row2, ...row2, ...row2];
  const duration = `${section.marqueeSpeedSeconds || 110}s`;

  return (
    <section id="testimonials" className="bg-white py-20 md:py-[120px]">
      <Reveal className="max-w-[600px] mx-auto mb-14 px-5 text-center">
        <EditableText
          section="testimonials_section"
          field="eyebrow"
          as="div"
          className="text-[12px] font-bold tracking-[0.96px] uppercase text-[#1C6BCF] mb-3"
        />
        <EditableText
          section="testimonials_section"
          field="heading"
          as="h2"
          className="text-[30px] leading-[1.12] tracking-[-0.9px] md:text-[40px] md:leading-[42px] md:tracking-[-1.2px] font-bold text-[#071312]"
        />
        <EditableText
          section="testimonials_section"
          field="subtitle"
          as="p"
          className="mt-3.5 text-[14px] leading-[21px] font-medium text-[#5E6870]"
        />
      </Reveal>

      <div
        className="max-w-[1072px] mx-auto overflow-hidden flex flex-col gap-6 motion-reduce:overflow-x-auto"
        style={{
          maskImage:
            "linear-gradient(90deg, transparent 0%, #000 8.2%, #000 91%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent 0%, #000 8.2%, #000 91%, transparent 100%)",
        }}
      >
        <div
          className="marquee-row flex w-max gap-6 animate-marquee-left"
          style={{ ["--marquee-duration" as string]: duration }}
        >
          {row1Loop.map((item, idx) => (
            <TestimonialCard key={`r1-${item.id}-${idx}`} item={item} />
          ))}
        </div>

        <div
          className="marquee-row flex w-max gap-6 animate-marquee-right"
          style={{ ["--marquee-duration" as string]: duration }}
        >
          {row2Loop.map((item, idx) => (
            <TestimonialCard key={`r2-${item.id}-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
