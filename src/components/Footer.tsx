"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { FooterData, ServiceItem, SiteSettings } from "@/lib/cms-types";
import { BrandLogoMark, SocialIcon } from "./Icons";
import { TrustBadge } from "./TrustBadge";
import { EditableText } from "./VisualEditContext";

export function Footer({
  site,
  footer,
  services,
}: {
  site: SiteSettings;
  footer: FooterData;
  services: ServiceItem[];
}) {
  const year = new Date().getFullYear();
  const copyrightText = (footer.copyrightText || "Copyright © {year} CorePlumb").replace(
    "{year}",
    String(year)
  );

  return (
    <footer className="bg-[#002454] pt-16 pb-8 px-5 md:pt-[80px] md:pb-[40px] md:px-16 text-white">
      <div className="max-w-[1072px] mx-auto">
        <div className="flex flex-col lg:flex-row justify-between gap-10 lg:gap-16">
          <div className="max-w-[297px]">
            <Link
              href="/#home"
              className="inline-flex items-center gap-2.5 text-[32px] font-bold tracking-[-0.8px] text-white"
            >
              {site.logoUrl ? (
                <Image
                  src={site.logoUrl}
                  alt={site.businessName}
                  width={32}
                  height={32}
                  className="w-8 h-8 object-contain"
                />
              ) : (
                <BrandLogoMark
                  className="w-[30px] h-[30px]"
                  customSvg={site.logoMarkSvg}
                />
              )}
              <span>{site.businessName}</span>
            </Link>

            <EditableText
              section="footer"
              field="blurb"
              as="p"
              className="mt-4 text-[14px] leading-[21px] font-medium text-white/90"
            />

            <div className="mt-5 flex items-center gap-3.5">
              {site.socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="text-white hover:opacity-70 transition-opacity duration-200 inline-flex"
                >
                  <SocialIcon platform={social.platform} className="w-6 h-6" />
                </a>
              ))}
            </div>

            <div className="mt-6">
              <TrustBadge
                href={site.trustpilotUrl}
                avatars={site.trustpilotAvatars}
                text={site.trustpilotText}
                compact
              />
            </div>
          </div>

          <div className="flex-1 max-w-[640px]">
            <EditableText
              section="footer"
              field="servicesHeading"
              as="h3"
              className="text-[20px] leading-[21px] font-bold tracking-[-0.6px] text-white"
            />

            <ul className="mt-5 grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 list-none">
              {services.map((svc) => (
                <li key={svc.id}>
                  <Link
                    href={`/services/${svc.slug}`}
                    className="text-[14px] font-medium text-white/90 hover:text-[#B8D7FF] transition-colors duration-200"
                  >
                    {svc.title}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="h-px bg-[rgba(187,221,255,0.05)] my-8" />

            <EditableText
              section="footer"
              field="contactHeading"
              as="h3"
              className="text-[20px] leading-[21px] font-bold tracking-[-0.6px] text-white"
            />

            <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3 text-[14px] text-white/90">
              <span>{site.address}</span>
              <a
                href={`tel:${site.phoneTel}`}
                className="hover:text-[#B8D7FF] transition-colors"
              >
                {site.phoneDisplay}
              </a>
              <a
                href={`mailto:${site.email}`}
                className="hover:text-[#B8D7FF] transition-colors"
              >
                {site.email}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[rgba(187,221,255,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[14px] text-white/50">
          <span>{copyrightText}</span>
          <Link
            href="/privacy-policy"
            className="hover:text-white transition-colors"
          >
            {footer.privacyLabel}
          </Link>
        </div>
      </div>
    </footer>
  );
}
