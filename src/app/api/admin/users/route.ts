import { NextResponse, type NextRequest } from "next/server";
import { getCurrentAdmin } from "@/lib/cms";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ users: [] });

  const { data, error } = await db
    .from("admins")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ users: data ?? [] });
}

export async function POST(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.role !== "owner") {
    return NextResponse.json(
      { error: "Only owners can manage admin users." },
      { status: 403 }
    );
  }

  const { email, password, role } = await request.json();
  if (!email || !password || !["owner", "editor"].includes(role)) {
    return NextResponse.json(
      { error: "Valid email, password, and role are required." },
      { status: 400 }
    );
  }

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ error: "Service key missing" }, { status: 503 });

  const { data: created, error: createErr } = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { role },
  });

  if (createErr || !created.user) {
    return NextResponse.json(
      { error: createErr?.message || "Failed to create user" },
      { status: 400 }
    );
  }

  const { data: row, error: insertErr } = await db
    .from("admins")
    .insert({ id: created.user.id, email, role })
    .select()
    .single();

  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 500 });
  }
  return NextResponse.json({ user: row });
}

export async function DELETE(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.role !== "owner") {
    return NextResponse.json(
      { error: "Only owners can remove admin users." },
      { status: 403 }
    );
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id || id === admin.id) {
    return NextResponse.json({ error: "Cannot delete yourself." }, { status: 400 });
  }

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ error: "Service key missing" }, { status: 503 });

  await db.from("admins").delete().eq("id", id);
  await db.auth.admin.deleteUser(id);
  return NextResponse.json({ ok: true });
}
