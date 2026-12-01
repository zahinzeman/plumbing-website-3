"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import type { NavigationData, SiteSettings } from "@/lib/cms-types";
import { ArrowRightIcon, BrandLogoMark } from "./Icons";

export function Navbar({
  site,
  navigation,
  alwaysSolid = false,
}: {
  site: SiteSettings;
  navigation: NavigationData;
  alwaysSolid?: boolean;
}) {
  const [scrolled, setScrolled] = useState(alwaysSolid);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (alwaysSolid) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [alwaysSolid]);

  const isSolid = alwaysSolid || scrolled;

  const handleQuoteFocus = () => {
    setMobileOpen(false);
    setTimeout(() => {
      const el = document.getElementById("firstName");
      if (el) el.focus({ preventScroll: true });
    }, 450);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 h-[72px] z-[100] px-6 transition-all duration-250 border-b ${
          isSolid
            ? "bg-white border-[rgba(0,36,84,0.06)]"
            : "bg-transparent border-transparent"
        }`}
      >
        <div className="max-w-[1072px] h-full mx-auto flex items-center justify-between gap-6">
          <Link
            href="/#home"
            className={`inline-flex items-center gap-2 text-[16px] font-bold tracking-[-0.32px] transition-colors duration-250 shrink-0 ${
              isSolid ? "text-[#1C6BCF]" : "text-white"
            }`}
          >
            {site.logoUrl ? (
              <Image
                src={site.logoUrl}
                alt={site.businessName}
                width={24}
                height={24}
                className="w-5 h-5 object-contain"
              />
            ) : (
              <BrandLogoMark
                className="w-5 h-5"
                customSvg={site.logoMarkSvg}
              />
            )}
            <span>{site.businessName}</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden min-[900px]:block">
            <ul className="flex items-center gap-6 list-none">
              {navigation.links.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className={`text-[14px] font-bold whitespace-nowrap transition-all duration-200 ${
                      isSolid
                        ? "text-[#002454] hover:text-[#1C6BCF]"
                        : "text-white/95 hover:opacity-70"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden min-[900px]:flex items-center gap-5 shrink-0">
            <a
              href={`tel:${site.phoneTel}`}
              className={`text-[14px] font-bold whitespace-nowrap transition-colors duration-250 ${
                isSolid
                  ? "text-[#002454] hover:text-[#1C6BCF]"
                  : "text-white hover:opacity-75"
              }`}
            >
              {site.phoneDisplay}
            </a>
            <Link
              href="/#home"
              onClick={handleQuoteFocus}
              className="group inline-flex items-center justify-center gap-2 bg-[#1C6BCF] hover:bg-[#02449C] active:scale-[0.98] text-white text-[14px] font-bold leading-none px-[18px] py-3 rounded-[10px] transition-all duration-200"
            >
              <span>{navigation.ctaLabel}</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className={`min-[900px]:hidden p-2 rounded-lg transition-colors duration-250 ${
              isSolid ? "text-[#002454]" : "text-white"
            }`}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer (<900px) */}
      <div
        className={`fixed top-[72px] left-0 right-0 bg-white border-b border-[rgba(0,36,84,0.08)] px-6 py-5 pb-7 flex flex-col gap-4 z-[99] shadow-2xl min-[900px]:hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileOpen
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "-translate-y-full opacity-0 pointer-events-none"
        }`}
        aria-hidden={!mobileOpen}
      >
        {navigation.links.map((link) => (
          <Link
            key={link.id}
            href={link.href}
            onClick={() => setMobileOpen(false)}
            className="text-[16px] font-bold text-[#002454] py-1"
          >
            {link.label}
          </Link>
        ))}
        <a
          href={`tel:${site.phoneTel}`}
          className="text-[15px] font-bold text-[#1C6BCF] pt-2 border-t border-[#EEF1F5]"
        >
          {site.phoneDisplay}
        </a>
        <Link
          href="/#home"
          onClick={handleQuoteFocus}
          className="group w-full inline-flex items-center justify-center gap-2 bg-[#1C6BCF] hover:bg-[#02449C] text-white text-[14px] font-bold px-[18px] py-3 rounded-[10px] transition-colors"
        >
          <span>{navigation.ctaLabel}</span>
          <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
        </Link>
      </div>
    </>
  );
}
