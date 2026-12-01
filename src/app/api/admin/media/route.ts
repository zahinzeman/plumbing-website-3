import { NextResponse, type NextRequest } from "next/server";
import sharp from "sharp";
import { getCurrentAdmin } from "@/lib/cms";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";
import { sanitizeSvg } from "@/lib/validation";

const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);
const RESPONSIVE_WIDTHS = [480, 960, 1600, 2400];

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ assets: [] });

  const { data, error } = await db
    .from("media_assets")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ assets: data ?? [] });
}

export async function POST(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceRoleSupabaseClient();
  if (!db) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is required for uploads." },
      { status: 503 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const altText = String(formData.get("altText") || "");
  const focalPoint = String(formData.get("focalPoint") || "50% 50%");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, WebP, and SVG images are allowed." },
      { status: 400 }
    );
  }
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "Image must be 8 MB or smaller." },
      { status: 400 }
    );
  }

  const rawBuf = Buffer.from(await file.arrayBuffer());
  const safeBase = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "") || "asset";
  const stamp = Date.now();

  if (file.type === "image/svg+xml") {
    const cleaned = sanitizeSvg(rawBuf.toString("utf8"));
    const cleanBuf = Buffer.from(cleaned, "utf8");
    const storagePath = `uploads/${stamp}-${safeBase}.svg`;
    const { error: uploadErr } = await db.storage
      .from("coreplumb-media")
      .upload(storagePath, cleanBuf, {
        contentType: "image/svg+xml",
        upsert: false,
      });
    if (uploadErr) {
      return NextResponse.json({ error: uploadErr.message }, { status: 500 });
    }
    const {
      data: { publicUrl },
    } = db.storage.from("coreplumb-media").getPublicUrl(storagePath);

    const { data: asset, error: dbErr } = await db
      .from("media_assets")
      .insert({
        storage_path: storagePath,
        public_url: publicUrl,
        variants: {},
        filename: file.name,
        mime_type: file.type,
        size_bytes: cleanBuf.byteLength,
        width: null,
        height: null,
        alt_text: altText,
        focal_point: focalPoint,
      })
      .select()
      .single();

    if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });
    return NextResponse.json({ asset });
  }

  const meta = await sharp(rawBuf).metadata();
  const mainBuffer = await sharp(rawBuf).webp({ quality: 86 }).toBuffer();
  const storagePath = `uploads/${stamp}-${safeBase}.webp`;

  const { error: uploadErr } = await db.storage
    .from("coreplumb-media")
    .upload(storagePath, mainBuffer, {
      contentType: "image/webp",
      upsert: false,
    });

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 500 });
  }

  const {
    data: { publicUrl },
  } = db.storage.from("coreplumb-media").getPublicUrl(storagePath);

  const variants: Record<string, string> = {};
  for (const w of RESPONSIVE_WIDTHS) {
    if ((meta.width ?? 0) >= w || w === 480) {
      const variantBuf = await sharp(rawBuf)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      const variantPath = `uploads/${stamp}-${safeBase}-${w}w.webp`;
      await db.storage.from("coreplumb-media").upload(variantPath, variantBuf, {
        contentType: "image/webp",
        upsert: false,
      });
      const {
        data: { publicUrl: vUrl },
      } = db.storage.from("coreplumb-media").getPublicUrl(variantPath);
      variants[String(w)] = vUrl;
    }
  }

  const { data: asset, error: dbErr } = await db
    .from("media_assets")
    .insert({
      storage_path: storagePath,
      public_url: publicUrl,
      variants,
      filename: `${safeBase}.webp`,
      mime_type: "image/webp",
      size_bytes: mainBuffer.byteLength,
      width: meta.width ?? null,
      height: meta.height ?? null,
      alt_text: altText,
      focal_point: focalPoint,
    })
    .select()
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });
  return NextResponse.json({ asset });
}

export async function PATCH(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ error: "Service key missing" }, { status: 503 });

  const { id, alt_text, focal_point } = await request.json();
  if (!id) return NextResponse.json({ error: "Missing asset id" }, { status: 400 });

  const { data, error } = await db
    .from("media_assets")
    .update({ alt_text: alt_text ?? "", focal_point: focal_point ?? "50% 50%" })
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ asset: data });
}

export async function DELETE(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const db = createServiceRoleSupabaseClient();
  if (!db) return NextResponse.json({ error: "Service key missing" }, { status: 503 });

  const { data: asset } = await db
    .from("media_assets")
    .select("storage_path")
    .eq("id", id)
    .maybeSingle();

  if (asset?.storage_path) {
    await db.storage.from("coreplumb-media").remove([asset.storage_path]);
  }

  await db.from("media_assets").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
