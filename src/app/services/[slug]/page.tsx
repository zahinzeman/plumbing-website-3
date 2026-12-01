import React, { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedCmsBundle, getServiceBySlug } from "@/lib/cms";
import { PublicPageShell } from "@/components/PublicPageShell";
import { Navbar } from "@/components/Navbar";
import { QuoteFormCard } from "@/components/QuoteFormCard";
import { CtaSection } from "@/components/CtaSection";
import { Footer } from "@/components/Footer";
import { BadgeCheckIcon, ServiceIcon } from "@/components/Icons";

export async function generateStaticParams() {
  const { services } = await getPublishedCmsBundle();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return {};
  return {
    title: service.seo_title || `${service.title} | CorePlumb`,
    description: service.seo_description || service.short_description,
    openGraph: {
      title: service.seo_title || service.title,
      description: service.seo_description || service.short_description,
      images: service.cover_image ? [{ url: service.cover_image }] : undefined,
    },
  };
}

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { sections, services } = await getPublishedCmsBundle();
  const service = services.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  return (
    <PublicPageShell initialSections={sections}>
      <Navbar
        site={sections.site_settings}
        navigation={sections.navigation}
        alwaysSolid
      />

      <main className="pt-[72px]">
        {/* Hero Band in #1C6BCF */}
        <section className="bg-[#1C6BCF] text-white py-16 md:py-24 px-5 md:px-16">
          <div className="max-w-[1072px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <Link
                href="/#services-grid"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.96px] text-[#B8D7FF] hover:text-white transition mb-4"
              >
                ← All Services
              </Link>
              <div className="flex items-center gap-3.5 mb-4">
                <span className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                  <ServiceIcon name={service.icon} className="w-7 h-7 text-white" />
                </span>
                <h1 className="text-[36px] md:text-[40px] leading-[1.08] tracking-[-1.2px] font-bold">
                  {service.title}
                </h1>
              </div>
              <p className="text-[16px] md:text-[18px] leading-[1.5] text-white/90 max-w-[560px]">
                {service.short_description}
              </p>

              {service.cover_image && (
                <div className="mt-8 relative w-full h-[260px] md:h-[340px] rounded-[24px] overflow-hidden bg-[#02449C]">
                  <Image
                    src={service.cover_image}
                    alt={service.cover_image_alt || service.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 600px"
                    className="object-cover"
                    style={{
                      objectPosition: service.cover_focal_point || "50% 50%",
                    }}
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <QuoteFormCard
                hero={sections.hero}
                serviceOptions={services.map((s) => s.title)}
                defaultService={service.title}
                turnstileSiteKey={
                  sections.site_settings.turnstileEnabled
                    ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
                    : undefined
                }
              />
            </div>
          </div>
        </section>

        {/* Rich-text body + Why Choose Us checklist */}
        <section className="bg-white py-16 md:py-24 px-5 md:px-6">
          <div className="max-w-[1072px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div
              className="lg:col-span-8 cms-prose"
              dangerouslySetInnerHTML={{ __html: service.body }}
            />

            <aside className="lg:col-span-4">
              <div className="rounded-[16px] border border-[#E3E8EF] p-6 bg-[#F8FAFD] sticky top-[100px]">
                <h2 className="text-[20px] font-bold text-[#071312] mb-4">
                  Why Choose CorePlumb
                </h2>
                <ul className="flex flex-col gap-3 list-none">
                  {sections.choose_us.checklist.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2.5 text-[15px] font-bold text-[#002454]"
                    >
                      <BadgeCheckIcon className="w-5 h-5 text-[#1C6BCF] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-6 border-t border-[#E3E8EF]">
                  <p className="text-[13px] text-[#5E6870] mb-3">
                    Need immediate assistance? Call our 24/7 dispatch line:
                  </p>
                  <a
                    href={`tel:${sections.site_settings.phoneTel}`}
                    className="w-full h-11 rounded-[10px] bg-[#1C6BCF] hover:bg-[#02449C] text-white text-[14px] font-bold inline-flex items-center justify-center transition"
                  >
                    {sections.site_settings.phoneDisplay}
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <CtaSection cta={sections.cta} site={sections.site_settings} />
      </main>

      <Footer
        site={sections.site_settings}
        footer={sections.footer}
        services={services}
      />
    </PublicPageShell>
  );
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ServiceDetailContent params={params} />
    </Suspense>
  );
}
