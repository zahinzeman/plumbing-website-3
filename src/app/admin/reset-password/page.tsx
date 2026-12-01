"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: err } = await supabase.auth.updateUser({ password });
      if (err) {
        setError(err.message);
        return;
      }
      router.push("/admin");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-[#F4F7FB]">
      <div className="w-full max-w-[420px] bg-white rounded-[16px] shadow-[0_24px_60px_rgba(0,36,84,0.10)] border border-[#E3E8EF] p-8">
        <h1 className="text-xl font-bold text-[#002454] mb-4">
          Set New Password
        </h1>
        {error && (
          <div className="mb-4 rounded-[10px] bg-red-50 text-[#E5484D] text-xs p-3">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="w-full h-11 px-3 rounded-[10px] bg-[rgba(28,107,207,0.08)] text-sm text-[#002454] outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-[10px] bg-[#1C6BCF] hover:bg-[#02449C] text-white text-sm font-bold cursor-pointer"
          >
            {loading ? "Saving…" : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
}
