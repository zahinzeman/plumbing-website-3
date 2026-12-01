import React from "react";
import { sanitizeSvg } from "@/lib/validation";

export function BrandLogoMark({
  className = "w-5 h-5",
  customSvg,
}: {
  className?: string;
  customSvg?: string;
}) {
  if (customSvg && customSvg.trim().startsWith("<svg")) {
    return (
      <span
        className={`inline-flex shrink-0 ${className}`}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: sanitizeSvg(customSvg) }}
      />
    );
  }
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 16.3C9.2 16.3 11 14.47 11 12.25C11 11.09 10.43 9.99 9.29 9.06C8.15 8.13 7.29 6.75 7 5.3C6.71 6.75 5.86 8.14 4.71 9.06C3.56 9.98 3 11.1 3 12.25C3 14.47 4.8 16.3 7 16.3Z" />
      <path d="M12.56 6.6C13.25 5.5 13.74 4.29 14 3.02C14.5 5.52 16 7.92 18 9.52C20 11.12 21 13.02 21 15.02C21.01 17.85 19.32 20.4 16.71 21.49C14.1 22.58 11.09 21.99 9.09 19.99" />
    </svg>
  );
}

export function ArrowRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="M12 5l7 7-7 7" />
    </svg>
  );
}

export function ArrowUpRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17L17 7" />
      <path d="M7 7h10v10" />
    </svg>
  );
}

export function BadgeCheckIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function StatIcon({
  name,
  className = "w-12 h-12",
}: {
  name: string;
  className?: string;
}) {
  if (name === "thumbs-up") {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7 10v12" />
        <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
      </svg>
    );
  }
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export function ServiceIcon({
  name,
  className = "w-10 h-10",
}: {
  name: string;
  className?: string;
}) {
  if (name.startsWith("<svg")) {
    return (
      <span
        className={`inline-flex shrink-0 ${className}`}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: sanitizeSvg(name) }}
      />
    );
  }
  if (name.startsWith("http://") || name.startsWith("https://") || name.startsWith("/")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={name} alt="" className={`${className} object-contain shrink-0`} />
    );
  }

  switch (name) {
    case "drain":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3.75v16.5M4.5 7.5l15 9M4.5 16.5l15-9" />
        </svg>
      );
    case "heater":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.25" y="5.25" width="19.5" height="13.5" rx="0.75" />
          <path d="M5.25 12h13.5M5.25 9h13.5M5.25 15h.75M9 15h6M18 15h.75" />
        </svg>
      );
    case "emergency":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21a9 9 0 1 1 9-9" />
          <path d="M12 6.75V12l4.5-2.25" />
          <circle cx="18" cy="16.5" r="2.25" />
          <path d="M15 21c.34-1.29 1.56-2.25 3-2.25s2.66.96 3 2.25" />
        </svg>
      );
    case "bathtub":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M1.5 9.75h21v3.75a4.5 4.5 0 0 1-4.5 4.5H6a4.5 4.5 0 0 1-4.5-4.5V9.75Z" />
          <path d="M6.75 18v2.25M17.25 18v2.25M12.75 9h6v4.5h-6zM5.25 9.75V4.88A1.88 1.88 0 0 1 9 4.5" />
        </svg>
      );
    case "droplet":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19.5 13.5C19.5 6.75 12 1.5 12 1.5S4.5 6.75 4.5 13.5a7.5 7.5 0 0 0 15 0Z" />
          <path d="M12.75 18a4.2 4.2 0 0 0 3.75-3.75" />
        </svg>
      );
    case "sewer":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="7.5" r="4.5" />
          <path d="M12 12v8.25M3.75 20.25h16.5" />
        </svg>
      );
    case "filtration":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19.5 13.5C19.5 6.75 12 1.5 12 1.5S4.5 6.75 4.5 13.5a7.5 7.5 0 0 0 15 0ZM12 1.5v19.5" />
        </svg>
      );
    case "sump":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2.25a3 3 0 0 1 3 3c0 1.1-.73 2.77-1.47 4.17m-3.06 0C9.73 8.02 9 6.36 9 5.25a3 3 0 0 1 3-3ZM12 21.75a3 3 0 0 1-3-3c0-1.1.73-2.77 1.47-4.17m3.06 0c.74 1.4 1.47 3.06 1.47 4.17a3 3 0 0 1-3 3ZM3.5 7.1a3 3 0 0 1 4.12-1.1c.96.55 2.03 2.02 2.87 3.36m0 5.28c-.84 1.34-1.91 2.8-2.87 3.36a3 3 0 1 1-3-5.2c1.38-.8 3.63-.77 5.22-.8m10.66-4.9a3 3 0 0 0-4.12-1.1c-.96.55-2.03 2.02-2.87 3.36m0 5.28c.84 1.34 1.91 2.8 2.87 3.36a3 3 0 1 0 3-5.2c-1.38-.8-3.63-.77-5.22-.8" />
        </svg>
      );
    case "pipe":
    default:
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10.5 15.75V13.5a3 3 0 0 1 3-3h2.25M4.5 15.75V13.5A9 9 0 0 1 13.5 4.5h2.25" />
          <rect x="15.75" y="3.75" width="3" height="7.5" rx="0.75" />
          <rect x="3.75" y="15.75" width="7.5" height="3" rx="0.75" />
          <path d="M10.5 18.75v3M4.5 18.75v3M21.75 4.5h-3M21.75 10.5h-3" />
        </svg>
      );
  }
}

export function SocialIcon({
  platform,
  className = "w-6 h-6",
}: {
  platform: string;
  className?: string;
}) {
  switch (platform) {
    case "facebook":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M15.75 8.25h-1.5A2.25 2.25 0 0 0 12 10.5V21M9 13.5h6" />
        </svg>
      );
    case "instagram":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="4.5" />
          <circle cx="12" cy="12" r="3.75" />
          <circle cx="16.875" cy="7.125" r="1.125" fill="currentColor" stroke="none" />
        </svg>
      );
    case "x":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4.5 3.75H9l10.5 16.5H15L4.5 3.75Z" />
          <path d="m10.68 13.46-6.18 6.79M19.5 3.75l-6.18 6.79" />
        </svg>
      );
    case "reddit":
    default:
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="17.25" cy="3" r="1.5" />
          <path d="M12 6.75 12.75 2.25l3.03.47M21.39 11.69A2.63 2.63 0 0 0 18.43 8.43C16.71 7.38 14.46 6.75 12 6.75s-4.71.63-6.43 1.68a2.63 2.63 0 1 0-2.96 3.26 5.2 5.2 0 0 0-.36 1.81c0 3.73 4.37 6.75 9.75 6.75s9.75-3.02 9.75-6.75c0-.62-.12-1.24-.36-1.81Z" />
          <circle cx="8.25" cy="12" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="15.75" cy="12" r="1.2" fill="currentColor" stroke="none" />
          <path d="M9 16.5c1.88 1 4.13 1 6 0" />
        </svg>
      );
  }
}

export function HeadsetIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
    </svg>
  );
}
