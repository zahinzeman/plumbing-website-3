import { NextResponse } from "next/server";
import { getCurrentAdmin, revalidateCms, saveVersionSnapshot } from "@/lib/cms";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

export async function POST() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceRoleSupabaseClient();
  if (!db) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY not configured." },
      { status: 503 }
    );
  }

  const { data: drafts } = await db.from("cms_section_drafts").select("*");
  const now = new Date().toISOString();

  if (drafts) {
    for (const draft of drafts) {
      await db.from("cms_sections").upsert(
        {
          key: draft.key,
          data: draft.data,
          published_at: now,
          updated_by: admin.id,
        },
        { onConflict: "key" }
      );
      await saveVersionSnapshot("section", draft.key, draft.data, admin.id);
    }
  }

  revalidateCms();
  return NextResponse.json({ ok: true, publishedAt: now });
}
