"use client";

import React, { useState } from "react";
import Link from "next/link";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${window.location.origin}/admin/reset-password`,
        }
      );
      if (resetErr) {
        setError(resetErr.message);
        return;
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-[#F4F7FB]">
      <div className="w-full max-w-[420px] bg-white rounded-[16px] shadow-[0_24px_60px_rgba(0,36,84,0.10)] border border-[#E3E8EF] p-8">
        <h1 className="text-xl font-bold text-[#002454] mb-2">
          Reset CMS Password
        </h1>
        <p className="text-sm text-[#5E6870] mb-6">
          Enter your admin email address and we&apos;ll send a reset link.
        </p>

        {sent ? (
          <div className="rounded-[10px] bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm p-4 mb-4">
            Check your inbox for a password reset link.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="rounded-[10px] bg-red-50 border border-[#E5484D]/40 text-[#E5484D] text-xs font-medium px-3 py-2.5">
                {error}
              </div>
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@coreplumb.com"
              className="w-full h-11 px-3 rounded-[10px] bg-[rgba(28,107,207,0.08)] text-sm text-[#002454] outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-[10px] bg-[#1C6BCF] hover:bg-[#02449C] text-white text-sm font-bold transition cursor-pointer"
            >
              {loading ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}

        <Link
          href="/admin/login"
          className="inline-block mt-4 text-xs font-semibold text-[#1C6BCF] hover:underline"
        >
          ← Back to sign in
        </Link>
      </div>
    </div>
  );
}
