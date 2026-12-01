"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { BrandLogoMark } from "@/components/Icons";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInErr || !data.user) {
        setError(signInErr?.message || "Invalid email or password.");
        return;
      }

      const { data: adminRow } = await supabase
        .from("admins")
        .select("id, role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (!adminRow) {
        await supabase.auth.signOut();
        setError("This account does not have CMS admin access.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to connect to Supabase."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-[#F4F7FB]">
      <div className="w-full max-w-[420px] bg-white rounded-[16px] shadow-[0_24px_60px_rgba(0,36,84,0.10)] border border-[#E3E8EF] p-8">
        <div className="flex items-center gap-2.5 text-[#1C6BCF] font-bold text-xl mb-2">
          <BrandLogoMark className="w-6 h-6" />
          <span>CorePlumb CMS</span>
        </div>
        <p className="text-sm text-[#5E6870] mb-6">
          Sign in to edit website copy, images, services, blog posts, and quote
          requests.
        </p>

        {error && (
          <div className="mb-4 rounded-[10px] bg-red-50 border border-[#E5484D]/40 text-[#E5484D] text-xs font-medium px-3 py-2.5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold text-[#071312] mb-1.5"
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@coreplumb.com"
              className="w-full h-11 px-3 rounded-[10px] bg-[rgba(28,107,207,0.08)] border border-transparent focus:border-[#1C6BCF] outline-none text-sm text-[#002454]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="admin-password"
                className="text-xs font-bold text-[#071312]"
              >
                Password
              </label>
              <Link
                href="/admin/forgot-password"
                className="text-xs font-semibold text-[#1C6BCF] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-11 px-3 rounded-[10px] bg-[rgba(28,107,207,0.08)] border border-transparent focus:border-[#1C6BCF] outline-none text-sm text-[#002454]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-[10px] bg-[#1C6BCF] hover:bg-[#02449C] text-white text-sm font-bold transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
