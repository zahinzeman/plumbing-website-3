import React, { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPostBySlug, getPublishedCmsBundle } from "@/lib/cms";
import { PublicPageShell } from "@/components/PublicPageShell";
import { Navbar } from "@/components/Navbar";
import { BlogCard } from "@/components/BlogSection";
import { formatBlogDate } from "@/lib/date-utils";
import { Footer } from "@/components/Footer";

export async function generateStaticParams() {
  const { blogPosts } = await getPublishedCmsBundle();
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return {};
  return {
    title: post.seo_title || `${post.title} | CorePlumb`,
    description: post.seo_description || post.excerpt,
    openGraph: {
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt,
      type: "article",
      images: post.cover_image ? [{ url: post.cover_image }] : undefined,
    },
  };
}

async function BlogPostContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { sections, services, blogPosts } = await getPublishedCmsBundle();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  const related = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_date,
    image: post.cover_image ? [post.cover_image] : undefined,
    author: {
      "@type": "Organization",
      name: sections.site_settings.businessName,
    },
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
  };

  return (
    <PublicPageShell initialSections={sections}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <Navbar
        site={sections.site_settings}
        navigation={sections.navigation}
        alwaysSolid
      />

      <main className="pt-[112px] pb-24 px-5 md:px-6 bg-white">
        <article className="max-w-[780px] mx-auto">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-[14px] font-bold text-[#1C6BCF] hover:text-[#02449C] transition mb-6"
          >
            ← Back to blog
          </Link>

          <div className="text-[12px] font-bold uppercase tracking-[0.96px] text-[#1C6BCF] mb-3">
            {formatBlogDate(post.published_date)}
          </div>

          <h1 className="text-[32px] md:text-[40px] leading-[1.08] tracking-[-1.2px] font-bold text-[#071312] mb-8">
            {post.title}
          </h1>

          {post.cover_image && (
            <div className="relative w-full h-[260px] md:h-[420px] rounded-[24px] overflow-hidden mb-10 bg-[#E8EDF4]">
              <Image
                src={post.cover_image}
                alt={post.cover_image_alt || post.title}
                fill
                priority
                sizes="(max-width: 780px) 100vw, 780px"
                className="object-cover"
                style={{ objectPosition: post.cover_focal_point || "50% 50%" }}
              />
            </div>
          )}

          <div
            className="cms-prose"
            dangerouslySetInnerHTML={{ __html: post.body }}
          />
        </article>

        {related.length > 0 && (
          <section className="max-w-[1072px] mx-auto mt-24 pt-16 border-t border-[#E9EDF2]">
            <h2 className="text-[28px] md:text-[32px] font-bold tracking-[-0.8px] text-[#071312] mb-8">
              More Plumbing Guides
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((item, idx) => (
                <BlogCard key={item.id} post={item} delay={idx * 0.08} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer
        site={sections.site_settings}
        footer={sections.footer}
        services={services}
      />
    </PublicPageShell>
  );
}

export default function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <BlogPostContent params={params} />
    </Suspense>
  );
}
