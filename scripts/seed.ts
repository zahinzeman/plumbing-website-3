import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_FAQS,
  DEFAULT_SECTIONS,
  DEFAULT_SERVICES,
  DEFAULT_TESTIMONIALS,
} from "../src/lib/default-cms-data";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@coreplumb.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "CorePlumbAdmin2026!";

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment / .env.local."
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const SOURCE_IMAGES: Array<{ url: string; name: string; alt: string }> = [
  {
    url: "https://framerusercontent.com/images/XRAGTmdxjMgYRYj40Jp6XsUhP2s.jpg",
    name: "hero-copper-pipes",
    alt: "Close-up of a plumber's hands fitting copper pipes and valves",
  },
  {
    url: "https://framerusercontent.com/images/gawrkwRyyC40pColKMwnRqzptlI.jpg",
    name: "trust-avatar-1",
    alt: "Verified Trustpilot customer avatar 1",
  },
  {
    url: "https://framerusercontent.com/images/GvIIYiCvs1fSYrsqT9kkYqRv4Y.jpg",
    name: "trust-avatar-2",
    alt: "Verified Trustpilot customer avatar 2",
  },
  {
    url: "https://framerusercontent.com/images/Oaq3OkXGEqvwFM2Dh3l0EOcXw6s.jpg",
    name: "trust-avatar-3",
    alt: "Verified Trustpilot customer avatar 3",
  },
  {
    url: "https://framerusercontent.com/images/pznYmOIZcPm7sbMMOuBMQEJvg.png",
    name: "choose-us-plumber",
    alt: "Smiling licensed plumber in navy overalls and cap",
  },
  {
    url: "https://framerusercontent.com/images/LTlNHzip8MHrO2JVE2LLGdqpi0A.jpg",
    name: "testimonial-michael",
    alt: "Michael Davis",
  },
  {
    url: "https://framerusercontent.com/images/to442zuHEdGaow0gjSmNT5yzc.jpg",
    name: "testimonial-sarah",
    alt: "Sarah Thompson",
  },
  {
    url: "https://framerusercontent.com/images/v8v51XbpODgo9Cp1mE5csE5J3M.jpg",
    name: "testimonial-james",
    alt: "James Carter",
  },
  {
    url: "https://framerusercontent.com/images/b7RRa7PNFkFmO1ooARZlEyJbio.jpg",
    name: "testimonial-emily",
    alt: "Emily Rodriguez",
  },
  {
    url: "https://framerusercontent.com/images/kwPQKPtChEqqEllORLhNsXng.jpg",
    name: "testimonial-robert",
    alt: "Robert Kim",
  },
  {
    url: "https://framerusercontent.com/images/WSG9zO2gwuXvFGlvYx1WZH4numg.jpg",
    name: "testimonial-linda",
    alt: "Linda Peters",
  },
  {
    url: "https://framerusercontent.com/images/aJKu89IQ2KEQADOI8FfrZE2XciI.png",
    name: "cta-plumber-cutout",
    alt: "Licensed plumber in yellow hard hat holding clipboard",
  },
  {
    url: "https://framerusercontent.com/images/lYoUZDPatySIr63Ju1bxj1Qfo.png",
    name: "cta-chrome-pipes-bg",
    alt: "Plumber working on chrome pipes",
  },
  {
    url: "https://framerusercontent.com/images/SmYE1W5z8tCRekNLWWn3QaNhaC0.jpg",
    name: "blog-water-heater-pipes",
    alt: "Plumber working on pipes in a cabinet",
  },
  {
    url: "https://framerusercontent.com/images/vOswIrNMG5ICtpnpwRtCIzjN3k.png",
    name: "blog-frozen-valve",
    alt: "Frozen red valve with icicles",
  },
];

async function ensureBucket() {
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((b) => b.id === "coreplumb-media");
  if (!exists) {
    const { error } = await supabase.storage.createBucket("coreplumb-media", {
      public: true,
      fileSizeLimit: 8388608,
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
    });
    if (error) throw error;
  }
}

async function migrateImages(): Promise<Map<string, string>> {
  const urlMap = new Map<string, string>();
  const widths = [480, 960, 1600, 2400];

  for (const img of SOURCE_IMAGES) {
    try {
      const res = await fetch(img.url);
      if (!res.ok) {
        console.warn(`Could not fetch ${img.url} (${res.status}), keeping original URL.`);
        urlMap.set(img.url, img.url);
        continue;
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      const meta = await sharp(buffer).metadata();
      const isPng = img.url.endsWith(".png");
      const mainExt = isPng ? "png" : "webp";
      const mainMime = isPng ? "image/png" : "image/webp";
      const mainBuffer = isPng
        ? await sharp(buffer).png({ compressionLevel: 8 }).toBuffer()
        : await sharp(buffer).webp({ quality: 86 }).toBuffer();

      const storagePath = `seed/${img.name}.${mainExt}`;
      const { error: uploadErr } = await supabase.storage
        .from("coreplumb-media")
        .upload(storagePath, mainBuffer, {
          contentType: mainMime,
          upsert: true,
        });

      if (uploadErr) {
        console.warn(`Upload failed for ${img.name}: ${uploadErr.message}`);
        urlMap.set(img.url, img.url);
        continue;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("coreplumb-media").getPublicUrl(storagePath);

      const variants: Record<string, string> = {};
      for (const w of widths) {
        if ((meta.width ?? 0) >= w || w === 480) {
          const variantBuf = await sharp(buffer)
            .resize({ width: w, withoutEnlargement: true })
            .webp({ quality: 82 })
            .toBuffer();
          const variantPath = `seed/${img.name}-${w}w.webp`;
          await supabase.storage.from("coreplumb-media").upload(variantPath, variantBuf, {
            contentType: "image/webp",
            upsert: true,
          });
          const {
            data: { publicUrl: varUrl },
          } = supabase.storage.from("coreplumb-media").getPublicUrl(variantPath);
          variants[String(w)] = varUrl;
        }
      }

      await supabase.from("media_assets").upsert(
        {
          storage_path: storagePath,
          public_url: publicUrl,
          variants,
          filename: `${img.name}.${mainExt}`,
          mime_type: mainMime,
          size_bytes: mainBuffer.byteLength,
          width: meta.width ?? null,
          height: meta.height ?? null,
          alt_text: img.alt,
          focal_point: "50% 50%",
        },
        { onConflict: "storage_path" }
      );

      urlMap.set(img.url, publicUrl);
      console.log(`Uploaded ${img.name} -> ${publicUrl}`);
    } catch (err) {
      console.warn(`Error processing ${img.url}:`, err);
      urlMap.set(img.url, img.url);
    }
  }

  return urlMap;
}

function replaceUrls<T>(obj: T, urlMap: Map<string, string>): T {
  let json = JSON.stringify(obj);
  for (const [src, dest] of urlMap.entries()) {
    json = json.split(src).join(dest);
  }
  return JSON.parse(json) as T;
}

async function ensureAdminUser() {
  const { data: usersList, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) throw listErr;

  let user = usersList.users.find(
    (u) => u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  if (!user) {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
      app_metadata: { role: "owner" },
    });
    if (createErr) throw createErr;
    user = created.user;
    console.log(`Created admin user ${ADMIN_EMAIL}`);
  } else {
    console.log(`Admin user ${ADMIN_EMAIL} already exists`);
  }

  const { error: adminInsertErr } = await supabase.from("admins").upsert(
    {
      id: user.id,
      email: ADMIN_EMAIL,
      role: "owner",
    },
    { onConflict: "id" }
  );
  if (adminInsertErr) throw adminInsertErr;
  return user.id;
}

async function main() {
  console.log("Seeding CorePlumb CMS database...");
  await ensureBucket();
  const urlMap = await migrateImages();
  const adminId = await ensureAdminUser();

  const sections = replaceUrls(DEFAULT_SECTIONS, urlMap);
  const services = replaceUrls(DEFAULT_SERVICES, urlMap);
  const blogPosts = replaceUrls(DEFAULT_BLOG_POSTS, urlMap);
  const testimonials = replaceUrls(DEFAULT_TESTIMONIALS, urlMap);
  const faqs = DEFAULT_FAQS;

  for (const [key, data] of Object.entries(sections)) {
    const { error: pubErr } = await supabase.from("cms_sections").upsert(
      { key, data, updated_by: adminId, published_at: new Date().toISOString() },
      { onConflict: "key" }
    );
    if (pubErr) throw pubErr;

    const { error: draftErr } = await supabase.from("cms_section_drafts").upsert(
      { key, data, updated_by: adminId, updated_at: new Date().toISOString() },
      { onConflict: "key" }
    );
    if (draftErr) throw draftErr;
  }

  for (const svc of services) {
    const { id: _unused, ...rest } = svc;
    const { error } = await supabase
      .from("services")
      .upsert(rest, { onConflict: "slug" });
    if (error) throw error;
  }

  for (const post of blogPosts) {
    const { id: _unused, ...rest } = post;
    const { error } = await supabase
      .from("blog_posts")
      .upsert(rest, { onConflict: "slug" });
    if (error) throw error;
  }

  // Only seed testimonials if empty to avoid duplicating on repeated runs
  const { count: testCount } = await supabase
    .from("testimonials")
    .select("*", { count: "exact", head: true });
  if ((testCount ?? 0) === 0) {
    const rows = testimonials.map(({ id: _unused, ...rest }) => rest);
    const { error } = await supabase.from("testimonials").insert(rows);
    if (error) throw error;
  }

  const { count: faqCount } = await supabase
    .from("faqs")
    .select("*", { count: "exact", head: true });
  if ((faqCount ?? 0) === 0) {
    const rows = faqs.map(({ id: _unused, ...rest }) => rest);
    const { error } = await supabase.from("faqs").insert(rows);
    if (error) throw error;
  }

  console.log("Seed completed successfully!");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
