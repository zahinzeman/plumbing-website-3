import { z } from "zod";

export const NAME_REGEX = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{1,50}$/;

export const quoteFormSchema = z.object({
  customerType: z.enum(["residential", "commercial"]),
  firstName: z
    .string()
    .trim()
    .min(1, "Please enter your first name")
    .max(50, "First name must be 50 characters or less")
    .regex(NAME_REGEX, "Please enter a valid first name"),
  lastName: z
    .string()
    .trim()
    .min(1, "Please enter your last name")
    .max(50, "Last name must be 50 characters or less")
    .regex(NAME_REGEX, "Please enter a valid last name"),
  email: z.string().trim().email("Please enter a valid email"),
  service: z.string().trim().min(1, "Please choose a service"),
  website: z.string().optional(), // honeypot
  renderedAt: z.number().optional(),
  pageUrl: z.string().optional(),
  turnstileToken: z.string().optional(),
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;

export const serviceUpsertSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  title: z.string().trim().min(2).max(120),
  short_description: z.string().trim().min(4).max(300),
  icon: z.string().trim().min(1).max(200),
  cover_image: z.string().trim().max(1000).default(""),
  cover_image_alt: z.string().trim().max(300).default(""),
  cover_focal_point: z.string().trim().max(50).default("50% 50%"),
  body: z.string().default(""),
  seo_title: z.string().trim().max(160).default(""),
  seo_description: z.string().trim().max(320).default(""),
  sort_order: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const blogUpsertSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  title: z.string().trim().min(2).max(180),
  published_date: z.string().trim().min(8).max(32),
  excerpt: z.string().trim().min(4).max(500),
  cover_image: z.string().trim().max(1000).default(""),
  cover_image_alt: z.string().trim().max(300).default(""),
  cover_focal_point: z.string().trim().max(50).default("50% 50%"),
  body: z.string().default(""),
  seo_title: z.string().trim().max(160).default(""),
  seo_description: z.string().trim().max(320).default(""),
  status: z.enum(["draft", "published", "scheduled"]).default("published"),
  scheduled_for: z.string().nullable().optional(),
});

export const testimonialUpsertSchema = z.object({
  id: z.string().optional(),
  quote: z.string().trim().min(4).max(600),
  name: z.string().trim().min(1).max(100),
  source: z.string().trim().min(1).max(120),
  avatar: z.string().trim().max(1000).default(""),
  stars: z.number().int().min(1).max(5).default(5),
  row_number: z.union([z.literal(1), z.literal(2)]).default(1),
  sort_order: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
});

export const faqUpsertSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(2).max(240),
  answer: z.string().trim().min(2).max(1500),
  sort_order: z.number().int().min(0).default(0),
  published: z.boolean().default(true),
  open_by_default: z.boolean().default(false),
});

export function sanitizeSvg(rawSvg: string): string {
  // Strip script tags, event handlers, foreignObject, and javascript: URIs
  return rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}
