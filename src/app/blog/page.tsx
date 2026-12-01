import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedCmsBundle } from "@/lib/cms";
import { PublicPageShell } from "@/components/PublicPageShell";
import { Navbar } from "@/components/Navbar";
import { BlogCard } from "@/components/BlogSection";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Blog & Plumbing Tips | CorePlumb",
  description:
    "Stay up-to-date with practical plumbing guides, maintenance checklists, and home water tips from CorePlumb.",
};

const PAGE_SIZE = 9;

async function BlogIndexContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);
  const { blogPosts } = await getPublishedCmsBundle();
  const totalPages = Math.max(1, Math.ceil(blogPosts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = blogPosts.slice(start, start + PAGE_SIZE);

  return (
    <>
      <div className="max-w-[1072px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visible.map((post, idx) => (
          <BlogCard key={post.id} post={post} delay={idx * 0.08} />
        ))}
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="max-w-[1072px] mx-auto mt-12 flex items-center justify-center gap-2"
        >
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/blog?page=${p}`}
              className={`w-10 h-10 rounded-[10px] text-sm font-bold inline-flex items-center justify-center transition ${
                p === currentPage
                  ? "bg-[#1C6BCF] text-white"
                  : "bg-[#EEF4FC] text-[#002454] hover:bg-[#B8D7FF]"
              }`}
            >
              {p}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { sections, services, blogPosts } = await getPublishedCmsBundle();

  return (
    <PublicPageShell initialSections={sections}>
      <Navbar
        site={sections.site_settings}
        navigation={sections.navigation}
        alwaysSolid
      />

      <main className="pt-[120px] pb-24 px-5 md:px-6 bg-white">
        <div className="max-w-[760px] mx-auto text-center mb-14">
          <div className="text-[12px] font-bold tracking-[0.96px] uppercase text-[#1C6BCF] mb-3">
            {sections.blog_section.eyebrow}
          </div>
          <h1 className="text-[36px] md:text-[40px] leading-[1.08] tracking-[-1.2px] font-bold text-[#071312]">
            {sections.blog_section.heading}
          </h1>
        </div>

        <Suspense
          fallback={
            <div className="max-w-[1072px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {blogPosts.slice(0, 9).map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          }
        >
          <BlogIndexContent searchParams={searchParams} />
        </Suspense>
      </main>

      <Footer
        site={sections.site_settings}
        footer={sections.footer}
        services={services}
      />
    </PublicPageShell>
  );
}
