import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import type {
  BlogPostItem,
  CmsBundle,
  CmsSectionKey,
  CmsSectionsMap,
  FaqItem,
  ServiceItem,
  TestimonialItem,
} from "./cms-types";
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_CMS_BUNDLE,
  DEFAULT_FAQS,
  DEFAULT_SECTIONS,
  DEFAULT_SERVICES,
  DEFAULT_TESTIMONIALS,
} from "./default-cms-data";
import {
  createPublicSupabaseClient,
  createServerSupabaseClient,
  createServiceRoleSupabaseClient,
} from "./supabase/server";

function mergeSections(
  rows: Array<{ key: string; data: unknown }> | null | undefined
): CmsSectionsMap {
  const result: CmsSectionsMap = structuredClone(DEFAULT_SECTIONS);
  if (!rows) return result;
  for (const row of rows) {
    const key = row.key as CmsSectionKey;
    if (key in result && row.data && typeof row.data === "object") {
      // @ts-expect-error merging typed section objects with stored JSONB
      result[key] = { ...result[key], ...row.data };
    }
  }
  return result;
}

export async function getPublishedCmsBundle(): Promise<CmsBundle> {
  "use cache";
  cacheTag("cms");
  cacheLife("hours");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return DEFAULT_CMS_BUNDLE;

  try {
    const nowIso = new Date().toISOString();
    const [sectionsRes, servicesRes, blogRes, testimonialsRes, faqsRes] =
      await Promise.all([
        supabase.from("cms_sections").select("key, data"),
        supabase
          .from("services")
          .select(
            "id, slug, title, short_description, icon, cover_image, cover_image_alt, cover_focal_point, body, seo_title, seo_description, sort_order, published"
          )
          .eq("published", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("blog_posts")
          .select(
            "id, slug, title, published_date, excerpt, cover_image, cover_image_alt, cover_focal_point, body, seo_title, seo_description, status, scheduled_for"
          )
          .eq("status", "published")
          .or(`scheduled_for.is.null,scheduled_for.lte.${nowIso}`)
          .order("published_date", { ascending: false }),
        supabase
          .from("testimonials")
          .select("id, quote, name, source, avatar, stars, row_number, sort_order, published")
          .eq("published", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("faqs")
          .select("id, question, answer, sort_order, published, open_by_default")
          .eq("published", true)
          .order("sort_order", { ascending: true }),
      ]);

    const hasSections = sectionsRes.data && sectionsRes.data.length > 0;
    const sections = hasSections
      ? mergeSections(sectionsRes.data)
      : DEFAULT_SECTIONS;

    const services =
      servicesRes.data && servicesRes.data.length > 0
        ? (servicesRes.data as ServiceItem[])
        : DEFAULT_SERVICES;

    const blogPosts =
      blogRes.data && blogRes.data.length > 0
        ? (blogRes.data as BlogPostItem[])
        : DEFAULT_BLOG_POSTS;

    const testimonials =
      testimonialsRes.data && testimonialsRes.data.length > 0
        ? (testimonialsRes.data as TestimonialItem[])
        : DEFAULT_TESTIMONIALS;

    const faqs =
      faqsRes.data && faqsRes.data.length > 0
        ? (faqsRes.data as FaqItem[])
        : DEFAULT_FAQS;

    return { sections, services, blogPosts, testimonials, faqs };
  } catch {
    return DEFAULT_CMS_BUNDLE;
  }
}

export async function getDraftCmsBundle(): Promise<CmsBundle> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return DEFAULT_CMS_BUNDLE;

  const [publishedRes, draftRes, servicesRes, blogRes, testimonialsRes, faqsRes] =
    await Promise.all([
      supabase.from("cms_sections").select("key, data"),
      supabase.from("cms_section_drafts").select("key, data"),
      supabase.from("services").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("blog_posts")
        .select("*")
        .order("published_date", { ascending: false }),
      supabase
        .from("testimonials")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
    ]);

  const sections = mergeSections([
    ...(publishedRes.data ?? []),
    ...(draftRes.data ?? []),
  ]);

  const services: ServiceItem[] = (servicesRes.data ?? []).map((row) => ({
    ...(row as ServiceItem),
    ...(row.draft_data && typeof row.draft_data === "object"
      ? (row.draft_data as Partial<ServiceItem>)
      : {}),
  }));

  const blogPosts: BlogPostItem[] = (blogRes.data ?? []).map((row) => ({
    ...(row as BlogPostItem),
    ...(row.draft_data && typeof row.draft_data === "object"
      ? (row.draft_data as Partial<BlogPostItem>)
      : {}),
  }));

  return {
    sections,
    services: services.length > 0 ? services : DEFAULT_SERVICES,
    blogPosts: blogPosts.length > 0 ? blogPosts : DEFAULT_BLOG_POSTS,
    testimonials:
      testimonialsRes.data && testimonialsRes.data.length > 0
        ? (testimonialsRes.data as TestimonialItem[])
        : DEFAULT_TESTIMONIALS,
    faqs:
      faqsRes.data && faqsRes.data.length > 0
        ? (faqsRes.data as FaqItem[])
        : DEFAULT_FAQS,
  };
}

export async function getServiceBySlug(slug: string): Promise<ServiceItem | null> {
  const bundle = await getPublishedCmsBundle();
  return bundle.services.find((s) => s.slug === slug) ?? null;
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPostItem | null> {
  const bundle = await getPublishedCmsBundle();
  return bundle.blogPosts.find((p) => p.slug === slug) ?? null;
}

export async function getCurrentAdmin(): Promise<{
  id: string;
  email: string;
  role: "owner" | "editor";
} | null> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return null;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: admin } = await supabase
      .from("admins")
      .select("id, email, role")
      .eq("id", user.id)
      .maybeSingle();

    if (!admin) return null;
    return admin as { id: string; email: string; role: "owner" | "editor" };
  } catch {
    return null;
  }
}

export async function saveVersionSnapshot(
  entityType: string,
  entityId: string,
  snapshot: unknown,
  userId?: string
) {
  const adminClient = createServiceRoleSupabaseClient();
  if (!adminClient) return;

  await adminClient.from("cms_versions").insert({
    entity_type: entityType,
    entity_id: entityId,
    snapshot,
    created_by: userId ?? null,
  });

  // Keep only the latest 20 versions per item
  const { data: oldVersions } = await adminClient
    .from("cms_versions")
    .select("id")
    .eq("entity_type", entityType)
    .eq("entity_id", entityId)
    .order("created_at", { ascending: false })
    .range(20, 100);

  if (oldVersions && oldVersions.length > 0) {
    await adminClient
      .from("cms_versions")
      .delete()
      .in(
        "id",
        oldVersions.map((v) => v.id)
      );
  }
}

export function revalidateCms() {
  revalidateTag("cms", "max");
  revalidatePath("/", "layout");
  revalidatePath("/blog", "page");
  revalidatePath("/privacy-policy", "page");
}
