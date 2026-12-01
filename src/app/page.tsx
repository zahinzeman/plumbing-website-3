import React from "react";
import { getPublishedCmsBundle } from "@/lib/cms";
import { PublicPageShell } from "@/components/PublicPageShell";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ChooseUsSection } from "@/components/ChooseUsSection";
import { ServicesSection } from "@/components/ServicesSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { CtaSection } from "@/components/CtaSection";
import { FaqSection } from "@/components/FaqSection";
import { BlogSection } from "@/components/BlogSection";
import { Footer } from "@/components/Footer";

export default async function HomePage() {
  const { sections, services, blogPosts, testimonials, faqs } =
    await getPublishedCmsBundle();

  const site = sections.site_settings;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const plumberJsonLd = {
    "@context": "https://schema.org",
    "@type": "Plumber",
    name: site.businessName,
    url: siteUrl,
    telephone: site.phoneDisplay,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address,
      addressCountry: "US",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "5.0",
      reviewCount: "100",
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <PublicPageShell initialSections={sections}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(plumberJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <Navbar site={site} navigation={sections.navigation} />

      <main>
        <HeroSection
          services={services}
          turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
        />
        <ChooseUsSection chooseUs={sections.choose_us} />
        <ServicesSection services={services} />
        <TestimonialsSection
          section={sections.testimonials_section}
          testimonials={testimonials}
        />
        <CtaSection cta={sections.cta} site={site} />
        <FaqSection section={sections.faq_section} faqs={faqs} />
        <BlogSection section={sections.blog_section} posts={blogPosts} />
      </main>

      <Footer site={site} footer={sections.footer} services={services} />
    </PublicPageShell>
  );
}
