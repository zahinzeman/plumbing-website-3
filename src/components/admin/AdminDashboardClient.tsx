"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { CmsBundle, CmsSectionKey, CmsSectionsMap } from "@/lib/cms-types";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { BrandLogoMark } from "@/components/Icons";
import { AdminSectionEditor } from "./AdminSectionEditors";
import {
  AdminBlogPanel,
  AdminFaqsPanel,
  AdminServicesPanel,
  AdminTestimonialsPanel,
} from "./AdminCollectionsPanel";
import { MediaLibraryModal } from "./AdminMediaPicker";
import { AdminQuotesPanel } from "./AdminQuotesPanel";

type NavKey =
  | { kind: "section"; key: CmsSectionKey; label: string }
  | {
      kind: "panel";
      key:
        | "services"
        | "blog_posts"
        | "testimonials"
        | "faqs"
        | "media"
        | "quotes"
        | "users";
      label: string;
    };

const NAV_GROUPS: Array<{ group: string; items: NavKey[] }> = [
  {
    group: "Homepage Sections",
    items: [
      { kind: "section", key: "navigation", label: "Navigation" },
      { kind: "section", key: "hero", label: "Hero & Quote Form" },
      { kind: "section", key: "choose_us", label: "Choose Us" },
      { kind: "section", key: "services_section", label: "Services Header" },
      {
        kind: "section",
        key: "testimonials_section",
        label: "Testimonials Header",
      },
      { kind: "section", key: "cta", label: "CTA Banner" },
      { kind: "section", key: "faq_section", label: "FAQ Header" },
      { kind: "section", key: "blog_section", label: "Blog Header" },
      { kind: "section", key: "footer", label: "Footer" },
    ],
  },
  {
    group: "Collections",
    items: [
      { kind: "panel", key: "services", label: "Services (9)" },
      { kind: "panel", key: "blog_posts", label: "Blog Posts" },
      { kind: "panel", key: "testimonials", label: "Testimonials" },
      { kind: "panel", key: "faqs", label: "FAQs" },
    ],
  },
  {
    group: "Pages & Assets",
    items: [
      { kind: "section", key: "privacy_policy", label: "Privacy Policy" },
      { kind: "panel", key: "media", label: "Media Library" },
    ],
  },
  {
    group: "Business",
    items: [
      { kind: "panel", key: "quotes", label: "Quote Requests" },
      { kind: "section", key: "site_settings", label: "Site Settings" },
      { kind: "panel", key: "users", label: "Admin Users" },
    ],
  },
];

interface VersionRow {
  id: string;
  created_at: string;
  snapshot: unknown;
}

interface AdminUserRow {
  id: string;
  email: string;
  role: "owner" | "editor";
  created_at: string;
}

export function AdminDashboardClient({
  initialBundle,
  currentAdmin,
}: {
  initialBundle: CmsBundle;
  currentAdmin: { id: string; email: string; role: "owner" | "editor" };
}) {
  const router = useRouter();
  const [active, setActive] = useState<NavKey>({
    kind: "section",
    key: "hero",
    label: "Hero & Quote Form",
  });
  const [sections, setSections] = useState<CmsSectionsMap>(
    initialBundle.sections
  );
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [previewKey, setPreviewKey] = useState(0);

  // Version history modal
  const [historyOpen, setHistoryOpen] = useState(false);
  const [versions, setVersions] = useState<VersionRow[]>([]);

  // Users panel
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"editor" | "owner">("editor");

  useEffect(() => {
    if (active.kind === "panel" && active.key === "users") {
      fetch("/api/admin/users")
        .then((r) => r.json())
        .then((d) => setUsers(d.users ?? []));
    }
  }, [active]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSaveSection = async (publish: boolean) => {
    if (active.kind !== "section") return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/sections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: active.key,
          data: sections[active.key],
          publish,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        showToast(j.error || "Failed to save");
        return;
      }
      if (publish) {
        setPreviewKey((k) => k + 1);
        showToast("Published live!");
      } else {
        showToast("Draft saved");
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePublishAll = async () => {
    setSaving(true);
    try {
      await fetch("/api/admin/publish", { method: "POST" });
      setPreviewKey((k) => k + 1);
      showToast("All drafts published live!");
    } finally {
      setSaving(false);
    }
  };

  const openHistory = async () => {
    if (active.kind !== "section") return;
    setHistoryOpen(true);
    const res = await fetch(
      `/api/admin/versions?entityType=section&entityId=${active.key}`
    );
    if (res.ok) {
      const json = await res.json();
      setVersions(json.versions ?? []);
    }
  };

  const restoreVersion = async (versionId: string) => {
    const res = await fetch("/api/admin/versions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ versionId }),
    });
    if (res.ok) {
      setHistoryOpen(false);
      router.refresh();
      window.location.reload();
    }
  };

  const handleLogout = async () => {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const createAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: newEmail,
        password: newPassword,
        role: newRole,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || "Error creating admin");
      return;
    }
    setUsers((prev) => [...prev, json.user]);
    setNewEmail("");
    setNewPassword("");
    showToast("Admin user added");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="h-16 bg-[#002454] text-white px-6 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <BrandLogoMark className="w-6 h-6 text-[#4A97FD]" />
          <span className="font-bold text-base">CorePlumb CMS</span>
          <span className="text-xs text-white/60 hidden sm:inline">
            {currentAdmin.email} ({currentAdmin.role})
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {toast && (
            <span className="text-xs font-bold text-emerald-300 bg-white/10 px-3 py-1 rounded-full">
              {toast}
            </span>
          )}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold transition"
          >
            View Live Site ↗
          </a>
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold transition cursor-pointer hidden xl:inline-flex"
          >
            {showPreview ? "Hide Preview" : "Show Preview"}
          </button>
          <button
            type="button"
            onClick={handlePublishAll}
            disabled={saving}
            className="px-3.5 py-1.5 rounded-lg bg-[#1C6BCF] hover:bg-[#4A97FD] text-xs font-bold transition cursor-pointer"
          >
            Publish All
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-red-500/80 text-xs font-bold transition cursor-pointer"
          >
            Log out
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-60 bg-white border-r border-slate-200 p-4 overflow-y-auto shrink-0 space-y-6">
          {NAV_GROUPS.map((grp) => (
            <div key={grp.group}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A8A8A] px-2 mb-2">
                {grp.group}
              </div>
              <ul className="space-y-1">
                {grp.items.map((item) => {
                  const isActive =
                    active.kind === item.kind && active.key === item.key;
                  return (
                    <li key={item.key}>
                      <button
                        type="button"
                        onClick={() => setActive(item)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                          isActive
                            ? "bg-[rgba(28,107,207,0.10)] text-[#1C6BCF]"
                            : "text-[#002454] hover:bg-slate-100"
                        }`}
                      >
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </aside>

        {/* Main Editor Pane */}
        <main className="flex-1 overflow-y-auto p-6">
          {active.kind === "section" && (
            <div className="max-w-3xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-bold text-[#002454]">
                  {active.label}
                </h1>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={openHistory}
                    className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-bold text-[#002454] cursor-pointer"
                  >
                    History (20)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveSection(false)}
                    disabled={saving}
                    className="px-3.5 py-2 rounded-lg bg-[#B8D7FF] text-[#1C6BCF] hover:bg-[#A3CBFF] text-xs font-bold cursor-pointer"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveSection(true)}
                    disabled={saving}
                    className="px-4 py-2 rounded-lg bg-[#1C6BCF] hover:bg-[#02449C] text-white text-xs font-bold cursor-pointer"
                  >
                    {saving ? "Publishing…" : "Publish Section"}
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <AdminSectionEditor
                  sectionKey={active.key}
                  sections={sections}
                  onChange={(key, next) =>
                    setSections((prev) => ({ ...prev, [key]: next }))
                  }
                />
              </div>
            </div>
          )}

          {active.kind === "panel" && active.key === "services" && (
            <AdminServicesPanel
              initialItems={initialBundle.services}
              onSaved={() => setPreviewKey((k) => k + 1)}
            />
          )}

          {active.kind === "panel" && active.key === "blog_posts" && (
            <AdminBlogPanel
              initialItems={initialBundle.blogPosts}
              onSaved={() => setPreviewKey((k) => k + 1)}
            />
          )}

          {active.kind === "panel" && active.key === "testimonials" && (
            <AdminTestimonialsPanel
              initialItems={initialBundle.testimonials}
              onSaved={() => setPreviewKey((k) => k + 1)}
            />
          )}

          {active.kind === "panel" && active.key === "faqs" && (
            <AdminFaqsPanel
              initialItems={initialBundle.faqs}
              onSaved={() => setPreviewKey((k) => k + 1)}
            />
          )}

          {active.kind === "panel" && active.key === "media" && (
            <MediaLibraryModal />
          )}

          {active.kind === "panel" && active.key === "quotes" && (
            <AdminQuotesPanel
              serviceNames={initialBundle.services.map((s) => s.title)}
            />
          )}

          {active.kind === "panel" && active.key === "users" && (
            <div className="max-w-2xl space-y-6">
              <h1 className="text-xl font-bold text-[#002454]">Admin Users</h1>
              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="p-4 flex items-center justify-between text-sm"
                  >
                    <div>
                      <span className="font-bold text-[#002454]">
                        {u.email}
                      </span>
                      <span className="ml-2 text-xs uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {u.role}
                      </span>
                    </div>
                    {currentAdmin.role === "owner" &&
                      u.id !== currentAdmin.id && (
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(
                              `/api/admin/users?id=${encodeURIComponent(u.id)}`,
                              { method: "DELETE" }
                            );
                            setUsers((prev) =>
                              prev.filter((x) => x.id !== u.id)
                            );
                          }}
                          className="text-xs font-bold text-[#E5484D] cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                  </div>
                ))}
              </div>

              {currentAdmin.role === "owner" && (
                <form
                  onSubmit={createAdminUser}
                  className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
                >
                  <h3 className="text-sm font-bold text-[#002454]">
                    Add CMS Admin
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="email"
                      required
                      placeholder="Email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
                    />
                    <input
                      type="password"
                      required
                      minLength={8}
                      placeholder="Password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
                    />
                    <select
                      value={newRole}
                      onChange={(e) =>
                        setNewRole(
                          e.target.value === "owner" ? "owner" : "editor"
                        )
                      }
                      className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
                    >
                      <option value="editor">Editor</option>
                      <option value="owner">Owner</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
                  >
                    Create Admin User
                  </button>
                </form>
              )}
            </div>
          )}
        </main>

        {/* Live Preview Pane (Desktop XL) */}
        {showPreview && (
          <aside className="hidden xl:flex flex-col w-[460px] border-l border-slate-200 bg-slate-100 shrink-0">
            <div className="h-10 px-4 bg-white border-b border-slate-200 flex items-center justify-between text-xs font-bold text-[#5E6870]">
              <span>Live Site Preview</span>
              <button
                type="button"
                onClick={() => setPreviewKey((k) => k + 1)}
                className="text-[#1C6BCF] hover:underline cursor-pointer"
              >
                Reload
              </button>
            </div>
            <iframe
              key={previewKey}
              src="/"
              title="Live preview"
              className="w-full flex-1 bg-white"
            />
          </aside>
        )}
      </div>

      {/* Version History Modal */}
      {historyOpen && (
        <div className="fixed inset-0 z-[260] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[80vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#002454]">
                Version History (Last 20)
              </h3>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="text-xs font-bold text-slate-500 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="p-4 overflow-y-auto divide-y divide-slate-100">
              {versions.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No published versions recorded yet for this section.
                </p>
              ) : (
                versions.map((v) => (
                  <div
                    key={v.id}
                    className="py-3 flex items-center justify-between gap-4 text-xs"
                  >
                    <span className="font-medium text-[#002454]">
                      {new Date(v.created_at).toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => restoreVersion(v.id)}
                      className="px-3 py-1 rounded-lg bg-[#B8D7FF] text-[#1C6BCF] font-bold cursor-pointer"
                    >
                      Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
