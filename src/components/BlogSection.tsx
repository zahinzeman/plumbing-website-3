"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { BlogPostItem, BlogSectionData } from "@/lib/cms-types";
import { formatBlogDate } from "@/lib/date-utils";
import { Reveal } from "./MotionHelpers";
import { EditableText, useVisualEdit } from "./VisualEditContext";

export function BlogCard({
  post,
  delay = 0,
}: {
  post: BlogPostItem;
  delay?: number;
}) {
  return (
    <Reveal delay={delay}>
      <Link
        href={`/blog/${post.slug}`}
        className="group relative h-[420px] md:h-[450px] rounded-[24px] overflow-hidden bg-[#1C6BCF] block"
      >
        {post.cover_image && (
          <Image
            src={post.cover_image}
            alt={post.cover_image_alt || post.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 344px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            style={{ objectPosition: post.cover_focal_point || "50% 50%" }}
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1]"
          style={{
            background:
              "linear-gradient(180deg, rgba(28,107,207,0) 0%, rgba(28,107,207,0.9) 48.68%, #1C6BCF 100%)",
          }}
        />
        <div className="absolute left-0 right-0 -bottom-[44px] z-[2] p-6 text-white transition-transform duration-350 ease-out group-hover:-translate-y-[44px]">
          <div className="text-[12px] font-bold text-white mb-2.5">
            {formatBlogDate(post.published_date)}
          </div>
          <h3 className="text-[28px] md:text-[32px] leading-[1.05] font-bold tracking-[-0.96px] text-white mb-2.5">
            {post.title}
          </h3>
          <p className="text-[16px] leading-[22.4px] text-white/95 line-clamp-4 mb-4">
            {post.excerpt}
          </p>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold tracking-[0.96px] uppercase text-white">
            DISCOVER MORE ↗
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

export function BlogSection({
  section: initialSection,
  posts,
}: {
  section: BlogSectionData;
  posts: BlogPostItem[];
}) {
  const ctx = useVisualEdit();
  const section = ctx?.sections.blog_section ?? initialSection;
  const visiblePosts = posts.slice(0, section.postsToShow || 3);

  return (
    <section id="blog" className="bg-white py-[72px] px-5 md:py-[100px] md:px-6">
      <Reveal className="max-w-[760px] mx-auto mb-14 text-center">
        <EditableText
          section="blog_section"
          field="eyebrow"
          as="div"
          className="text-[12px] font-bold tracking-[0.96px] uppercase text-[#1C6BCF] mb-3"
        />
        <EditableText
          section="blog_section"
          field="heading"
          as="h2"
          className="text-[30px] leading-[1.12] tracking-[-0.9px] md:text-[40px] md:leading-[42px] md:tracking-[-1.2px] font-bold text-[#071312]"
        />
      </Reveal>

      <div className="max-w-[1072px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visiblePosts.map((post, idx) => (
          <BlogCard key={post.id} post={post} delay={idx * 0.08} />
        ))}
      </div>
    </section>
  );
}
