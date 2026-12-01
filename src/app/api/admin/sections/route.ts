import { NextResponse, type NextRequest } from "next/server";
import { getCurrentAdmin, revalidateCms, saveVersionSnapshot } from "@/lib/cms";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ drafts: [], published: [] });

  const [draftsRes, pubRes] = await Promise.all([
    db.from("cms_section_drafts").select("*"),
    db.from("cms_sections").select("*"),
  ]);

  return NextResponse.json({
    drafts: draftsRes.data ?? [],
    published: pubRes.data ?? [],
  });
}

export async function POST(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceRoleSupabaseClient();
  if (!db) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY not configured." },
      { status: 503 }
    );
  }

  const { key, data, publish } = await request.json();
  if (!key || !data || typeof data !== "object") {
    return NextResponse.json({ error: "Invalid section payload" }, { status: 400 });
  }

  const now = new Date().toISOString();

  const { error: draftErr } = await db.from("cms_section_drafts").upsert(
    {
      key,
      data,
      updated_at: now,
      updated_by: admin.id,
    },
    { onConflict: "key" }
  );

  if (draftErr) {
    return NextResponse.json({ error: draftErr.message }, { status: 500 });
  }

  if (publish) {
    const { error: pubErr } = await db.from("cms_sections").upsert(
      {
        key,
        data,
        published_at: now,
        updated_by: admin.id,
      },
      { onConflict: "key" }
    );
    if (pubErr) {
      return NextResponse.json({ error: pubErr.message }, { status: 500 });
    }
    await saveVersionSnapshot("section", key, data, admin.id);
    revalidateCms();
  }

  return NextResponse.json({ ok: true, published: Boolean(publish) });
}
