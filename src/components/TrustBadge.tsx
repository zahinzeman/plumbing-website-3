import React from "react";
import Image from "next/image";
import { ArrowUpRightIcon } from "./Icons";

export function TrustBadge({
  href,
  avatars,
  text,
  compact = false,
  withShadow = false,
}: {
  href: string;
  avatars: string[];
  text: string;
  compact?: boolean;
  withShadow?: boolean;
}) {
  return (
    <a
      href={href || "https://www.trustpilot.com/"}
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex items-center justify-between gap-[10px] rounded-[16px] bg-white/20 hover:bg-white/28 backdrop-blur-sm transition-colors duration-200 ${
        compact ? "w-[297px] max-w-full p-[14px]" : "w-[344px] max-w-full min-h-[69px] p-4"
      }`}
    >
      <div className="flex items-center gap-[10px] min-w-0">
        <div className="flex items-center shrink-0">
          {avatars.slice(0, 3).map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className={`relative w-9 h-9 rounded-full overflow-hidden border-2 border-white bg-[#D9E6F7] ${
                idx > 0 ? "-ml-4" : ""
              }`}
            >
              <Image
                src={src}
                alt={`Verified customer ${idx + 1}`}
                fill
                sizes="36px"
                className="object-cover"
              />
            </div>
          ))}
        </div>
        <div
          className={`flex flex-col gap-0.5 min-w-0 ${
            withShadow ? "drop-shadow-[0_2px_16px_rgba(0,0,0,0.35)]" : ""
          }`}
        >
          <div
            className="text-[#F0B429] text-[16px] leading-none tracking-[2px]"
            aria-label="5 out of 5 stars"
          >
            ★★★★★
          </div>
          <div
            className={`font-bold text-white leading-[1.25] whitespace-nowrap truncate ${
              compact ? "text-[11px]" : "text-[12px]"
            }`}
          >
            {text}
          </div>
        </div>
      </div>
      <div
        className="w-8 h-8 rounded-[12px] bg-white/20 flex items-center justify-center shrink-0 text-white"
        aria-hidden="true"
      >
        <ArrowUpRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
      </div>
    </a>
  );
}
