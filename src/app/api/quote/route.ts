import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getPublishedCmsBundle } from "@/lib/cms";
import { sendQuoteEmails } from "@/lib/email";
import {
  createPublicSupabaseClient,
  createServiceRoleSupabaseClient,
} from "@/lib/supabase/server";
import { quoteFormSchema } from "@/lib/validation";

const memoryRateLimit = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS = 5;

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

async function checkRateLimit(ipHash: string): Promise<boolean> {
  const serviceClient = createServiceRoleSupabaseClient();
  const cutoffIso = new Date(Date.now() - WINDOW_MS).toISOString();

  if (serviceClient) {
    const { count } = await serviceClient
      .from("quote_rate_limits")
      .select("*", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", cutoffIso);

    if ((count ?? 0) >= MAX_REQUESTS) {
      return false;
    }

    await serviceClient.from("quote_rate_limits").insert({ ip_hash: ipHash });
    return true;
  }

  const now = Date.now();
  const timestamps = (memoryRateLimit.get(ipHash) ?? []).filter(
    (t) => now - t < WINDOW_MS
  );
  if (timestamps.length >= MAX_REQUESTS) {
    return false;
  }
  timestamps.push(now);
  memoryRateLimit.set(ipHash, timestamps);
  return true;
}

export async function POST(request: NextRequest) {
  try {
    const raw = await request.json();
    const parsed = quoteFormSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid form data.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // 1. Honeypot rejection
    if (data.website && data.website.trim().length > 0) {
      return NextResponse.json({ ok: true }); // Silent drop for bots
    }

    // 2. Minimum fill time (< 2 seconds)
    if (typeof data.renderedAt === "number" && Date.now() - data.renderedAt < 2000) {
      return NextResponse.json(
        { error: "Submission was too fast. Please try again." },
        { status: 400 }
      );
    }

    // 3. Rate limit (5 submissions per IP per 10 minutes)
    const ipHash = hashIp(getClientIp(request));
    const allowed = await checkRateLimit(ipHash);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many quote requests. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const { sections } = await getPublishedCmsBundle();
    const site = sections.site_settings;

    // 4. Optional Cloudflare Turnstile verification
    if (site.turnstileEnabled && process.env.TURNSTILE_SECRET_KEY) {
      if (!data.turnstileToken) {
        return NextResponse.json(
          { error: "Verification check is required." },
          { status: 400 }
        );
      }
      const verifyRes = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            secret: process.env.TURNSTILE_SECRET_KEY,
            response: data.turnstileToken,
          }),
        }
      );
      const verifyJson = await verifyRes.json();
      if (!verifyJson.success) {
        return NextResponse.json(
          { error: "Bot verification failed. Please retry." },
          { status: 400 }
        );
      }
    }

    // 5. Save to quote_requests
    const dbClient =
      createServiceRoleSupabaseClient() || createPublicSupabaseClient();

    if (!dbClient) {
      return NextResponse.json(
        { error: "Database connection is not configured." },
        { status: 503 }
      );
    }

    const { error: insertErr } = await dbClient.from("quote_requests").insert({
      customer_type: data.customerType,
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email,
      service: data.service,
      page_url: data.pageUrl ?? null,
      user_agent: request.headers.get("user-agent") ?? null,
      status: "new",
      notes: "",
    });

    if (insertErr) {
      console.error("Failed to save quote_requests row:", insertErr.message);
      return NextResponse.json(
        { error: sections.hero.errorBannerText },
        { status: 500 }
      );
    }

    // 6. Send notification (+ optional confirmation) email
    try {
      await sendQuoteEmails({
        site,
        quote: {
          customerType: data.customerType,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          service: data.service,
        },
      });
    } catch (emailErr) {
      console.warn("Quote saved, email dispatch failed:", emailErr);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Quote POST error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
