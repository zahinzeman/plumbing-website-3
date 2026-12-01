import React from "react";
import type { Metadata } from "next";
import { getPublishedCmsBundle } from "@/lib/cms";
import { PublicPageShell } from "@/components/PublicPageShell";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy | CorePlumb",
  description: "How CorePlumb collects, uses, and protects your contact information.",
};

export default async function PrivacyPolicyPage() {
  const { sections, services } = await getPublishedCmsBundle();
  const policy = sections.privacy_policy;

  return (
    <PublicPageShell initialSections={sections}>
      <Navbar
        site={sections.site_settings}
        navigation={sections.navigation}
        alwaysSolid
      />

      <main className="pt-[120px] pb-24 px-5 md:px-6 bg-white">
        <div className="max-w-[780px] mx-auto">
          <div className="text-[12px] font-bold uppercase tracking-[0.96px] text-[#1C6BCF] mb-3">
            Last Updated: {policy.lastUpdated}
          </div>
          <h1 className="text-[36px] md:text-[40px] leading-[1.08] tracking-[-1.2px] font-bold text-[#071312] mb-8">
            {policy.title}
          </h1>
          <div
            className="cms-prose"
            dangerouslySetInnerHTML={{ __html: policy.body }}
          />
        </div>
      </main>

      <Footer
        site={sections.site_settings}
        footer={sections.footer}
        services={services}
      />
    </PublicPageShell>
  );
}
