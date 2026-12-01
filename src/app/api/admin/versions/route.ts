import { NextResponse, type NextRequest } from "next/server";
import { getCurrentAdmin, revalidateCms } from "@/lib/cms";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const entityType = request.nextUrl.searchParams.get("entityType");
  const entityId = request.nextUrl.searchParams.get("entityId");
  if (!entityType || !entityId) {
    return NextResponse.json({ error: "Missing entityType or entityId" }, { status: 400 });
  }

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ versions: [] });

  const { data, error } = await db
    .from("cms_versions")
    .select("*")
    .eq("entity_type", entityType)
    .eq("entity_id", entityId)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ versions: data ?? [] });
}

export async function POST(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { versionId } = await request.json();
  if (!versionId) {
    return NextResponse.json({ error: "Missing versionId" }, { status: 400 });
  }

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ error: "Service key missing" }, { status: 503 });

  const { data: version, error: verErr } = await db
    .from("cms_versions")
    .select("*")
    .eq("id", versionId)
    .single();

  if (verErr || !version) {
    return NextResponse.json({ error: "Version not found" }, { status: 404 });
  }

  const now = new Date().toISOString();

  if (version.entity_type === "section") {
    await db.from("cms_section_drafts").upsert(
      {
        key: version.entity_id,
        data: version.snapshot,
        updated_at: now,
        updated_by: admin.id,
      },
      { onConflict: "key" }
    );
    await db.from("cms_sections").upsert(
      {
        key: version.entity_id,
        data: version.snapshot,
        published_at: now,
        updated_by: admin.id,
      },
      { onConflict: "key" }
    );
  } else if (
    ["services", "blog_posts", "testimonials", "faqs"].includes(
      version.entity_type
    )
  ) {
    const snapshot = { ...(version.snapshot as Record<string, unknown>) };
    delete snapshot.id;
    delete snapshot.created_at;
    snapshot.updated_at = now;
    await db
      .from(version.entity_type)
      .update(snapshot)
      .eq("id", version.entity_id);
  }

  revalidateCms();
  return NextResponse.json({ ok: true });
}
