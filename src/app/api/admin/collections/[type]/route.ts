import { NextResponse, type NextRequest } from "next/server";
import { getCurrentAdmin, revalidateCms, saveVersionSnapshot } from "@/lib/cms";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";
import {
  blogUpsertSchema,
  faqUpsertSchema,
  serviceUpsertSchema,
  testimonialUpsertSchema,
} from "@/lib/validation";

const VALID_TYPES = new Set([
  "services",
  "blog_posts",
  "testimonials",
  "faqs",
]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ type: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { type } = await context.params;
  if (!VALID_TYPES.has(type)) {
    return NextResponse.json({ error: "Invalid collection" }, { status: 400 });
  }

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ error: "Service key missing" }, { status: 503 });

  const orderCol = type === "blog_posts" ? "published_date" : "sort_order";
  const ascending = type !== "blog_posts";
  const { data, error } = await db
    .from(type)
    .select("*")
    .order(orderCol, { ascending });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ type: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { type } = await context.params;
  if (!VALID_TYPES.has(type)) {
    return NextResponse.json({ error: "Invalid collection" }, { status: 400 });
  }

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ error: "Service key missing" }, { status: 503 });

  const body = await request.json();

  // Reorder action
  if (body.action === "reorder" && Array.isArray(body.orderedIds)) {
    const ids: string[] = body.orderedIds;
    for (let i = 0; i < ids.length; i++) {
      await db.from(type).update({ sort_order: i + 1 }).eq("id", ids[i]);
    }
    revalidateCms();
    return NextResponse.json({ ok: true });
  }

  const schemaMap = {
    services: serviceUpsertSchema,
    blog_posts: blogUpsertSchema,
    testimonials: testimonialUpsertSchema,
    faqs: faqUpsertSchema,
  } as const;

  const schema = schemaMap[type as keyof typeof schemaMap];
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const { id, ...fields } = parsed.data as Record<string, unknown> & {
    id?: string;
  };
  const payload = { ...fields, updated_at: new Date().toISOString() };

  let savedRow: Record<string, unknown> | null = null;
  if (id) {
    const { data, error } = await db
      .from(type)
      .update(payload)
      .eq("id", id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    savedRow = data;
  } else {
    const { data, error } = await db
      .from(type)
      .insert(payload)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    savedRow = data;
  }

  if (savedRow?.id) {
    await saveVersionSnapshot(type, String(savedRow.id), savedRow, admin.id);
  }

  revalidateCms();
  return NextResponse.json({ item: savedRow });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ type: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { type } = await context.params;
  if (!VALID_TYPES.has(type)) {
    return NextResponse.json({ error: "Invalid collection" }, { status: 400 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ error: "Service key missing" }, { status: 503 });

  const { error } = await db.from(type).delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidateCms();
  return NextResponse.json({ ok: true });
}
