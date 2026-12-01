import { NextResponse, type NextRequest } from "next/server";
import { getCurrentAdmin } from "@/lib/cms";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ quotes: [] });

  const status = request.nextUrl.searchParams.get("status");
  const service = request.nextUrl.searchParams.get("service");
  const customerType = request.nextUrl.searchParams.get("customerType");
  const search = request.nextUrl.searchParams.get("q")?.trim().toLowerCase();
  const format = request.nextUrl.searchParams.get("format");

  let query = db
    .from("quote_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (status && status !== "all") query = query.eq("status", status);
  if (service && service !== "all") query = query.eq("service", service);
  if (customerType && customerType !== "all") {
    query = query.eq("customer_type", customerType);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  let rows = data ?? [];
  if (search) {
    rows = rows.filter((r) =>
      `${r.first_name} ${r.last_name} ${r.email} ${r.service}`
        .toLowerCase()
        .includes(search)
    );
  }

  if (format === "csv") {
    const header = [
      "ID",
      "Created At",
      "Customer Type",
      "First Name",
      "Last Name",
      "Email",
      "Service",
      "Status",
      "Notes",
    ];
    const csvLines = [
      header.join(","),
      ...rows.map((r) =>
        [
          r.id,
          r.created_at,
          r.customer_type,
          r.first_name,
          r.last_name,
          r.email,
          r.service,
          r.status,
          r.notes ?? "",
        ]
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ];
    return new NextResponse(csvLines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="coreplumb-quotes.csv"',
      },
    });
  }

  return NextResponse.json({ quotes: rows });
}

export async function PATCH(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ error: "Service key missing" }, { status: 503 });

  const { id, status, notes } = await request.json();
  if (!id) return NextResponse.json({ error: "Missing quote id" }, { status: 400 });

  const updates: Record<string, string> = {};
  if (status && ["new", "contacted", "closed"].includes(status)) {
    updates.status = status;
  }
  if (typeof notes === "string") {
    updates.notes = notes;
  }

  const { data, error } = await db
    .from("quote_requests")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ quote: data });
}
