"use client";

import React from "react";
import Link from "next/link";
import type { ServiceItem } from "@/lib/cms-types";
import { ServiceIcon } from "./Icons";
import { Reveal } from "./MotionHelpers";
import { EditableText, useVisualEdit } from "./VisualEditContext";

export function ServicesSection({ services }: { services: ServiceItem[] }) {
  const ctx = useVisualEdit();
  if (!ctx) return null;

  return (
    <section
      id="services-grid"
      className="bg-[#1C6BCF] py-20 px-5 lg:py-[120px] lg:px-16"
    >
      <Reveal className="max-w-[760px] mx-auto text-center text-white">
        <EditableText
          section="services_section"
          field="heading"
          as="h2"
          className="text-[30px] leading-[1.12] tracking-[-0.9px] lg:text-[40px] lg:leading-[42px] lg:tracking-[-1.2px] font-bold text-white"
        />
        <EditableText
          section="services_section"
          field="paragraph"
          as="p"
          className="mt-6 text-[16px] leading-[22.4px] text-white/95"
        />
      </Reveal>

      <Reveal className="max-w-[1200px] mx-auto mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[1px] bg-white/[0.12] rounded-[16px] overflow-hidden">
        {services.map((svc) => (
          <Link
            key={svc.id}
            href={`/services/${svc.slug}`}
            className="group relative h-[160px] lg:h-[200px] bg-[#1C6BCF] p-6 flex flex-col justify-between overflow-hidden text-white"
          >
            {/* Base tile overlay rgba(2,68,156,0.30) */}
            <span
              className="absolute inset-0 bg-[rgba(2,68,156,0.30)] transition-opacity duration-300 group-hover:opacity-0"
              aria-hidden="true"
            />
            {/* Hover gradient */}
            <span
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background: "linear-gradient(117deg, #4A97FD 0%, #02449C 100%)",
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-center gap-3.5">
              <ServiceIcon
                name={svc.icon}
                className="w-10 h-10 text-white transition-transform duration-300 group-hover:scale-[1.08]"
              />
              <h3 className="text-[22px] lg:text-[24px] leading-[25.2px] font-bold tracking-[-0.72px] text-white">
                {svc.title}
              </h3>
            </div>

            <p className="relative z-10 text-[16px] leading-[19.2px] text-white/95 max-w-[250px]">
              {svc.short_description}
            </p>
          </Link>
        ))}
      </Reveal>
    </section>
  );
}
