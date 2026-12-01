"use client";

import React, { createContext, useContext, useState } from "react";
import type { CmsSectionKey, CmsSectionsMap, MediaAssetItem } from "@/lib/cms-types";

interface VisualEditContextValue {
  isAdmin: boolean;
  editMode: boolean;
  setEditMode: (v: boolean) => void;
  sections: CmsSectionsMap;
  dirtyKeys: Set<CmsSectionKey>;
  updateField: <K extends CmsSectionKey, F extends keyof CmsSectionsMap[K]>(
    section: K,
    field: F,
    value: CmsSectionsMap[K][F]
  ) => void;
  openMediaPicker: (onSelect: (url: string, alt?: string, focalPoint?: string) => void) => void;
}

const VisualEditContext = createContext<VisualEditContextValue | null>(null);

export function useVisualEdit() {
  return useContext(VisualEditContext);
}

export function VisualEditProvider({
  initialSections,
  isAdmin = false,
  children,
}: {
  initialSections: CmsSectionsMap;
  isAdmin?: boolean;
  children: React.ReactNode;
}) {
  const [sections, setSections] = useState<CmsSectionsMap>(initialSections);
  const [editMode, setEditMode] = useState(false);
  const [dirtyKeys, setDirtyKeys] = useState<Set<CmsSectionKey>>(new Set());
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetItem[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaCallback, setMediaCallback] = useState<
    ((url: string, alt?: string, focalPoint?: string) => void) | null
  >(null);

  const updateField = <K extends CmsSectionKey, F extends keyof CmsSectionsMap[K]>(
    section: K,
    field: F,
    value: CmsSectionsMap[K][F]
  ) => {
    setSections((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
    setDirtyKeys((prev) => new Set(prev).add(section));
  };

  const openMediaPicker = async (
    onSelect: (url: string, alt?: string, focalPoint?: string) => void
  ) => {
    setMediaCallback(() => onSelect);
    setMediaOpen(true);
    setMediaLoading(true);
    try {
      const res = await fetch("/api/admin/media");
      if (res.ok) {
        const json = await res.json();
        setMediaAssets(json.assets ?? []);
      }
    } finally {
      setMediaLoading(false);
    }
  };

  const handleSave = async (publish: boolean) => {
    if (dirtyKeys.size === 0 && !publish) return;
    setSaving(true);
    setStatusMessage(null);
    try {
      const keysToSave =
        dirtyKeys.size > 0
          ? Array.from(dirtyKeys)
          : (Object.keys(sections) as CmsSectionKey[]);

      for (const key of keysToSave) {
        const res = await fetch("/api/admin/sections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, data: sections[key], publish }),
        });
        if (!res.ok) throw new Error("Failed to save section");
      }

      if (publish) {
        await fetch("/api/admin/publish", { method: "POST" });
      }

      setDirtyKeys(new Set());
      setStatusMessage(publish ? "Published live!" : "Draft saved");
      setTimeout(() => setStatusMessage(null), 3000);
    } catch {
      setStatusMessage("Error saving changes");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setSections(initialSections);
    setDirtyKeys(new Set());
    setEditMode(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    setMediaLoading(true);
    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const { asset } = await res.json();
        if (asset) {
          setMediaAssets((prev) => [asset, ...prev]);
        }
      }
    } finally {
      setMediaLoading(false);
    }
  };

  return (
    <VisualEditContext.Provider
      value={{
        isAdmin,
        editMode,
        setEditMode,
        sections,
        dirtyKeys,
        updateField,
        openMediaPicker,
      }}
    >
      {isAdmin && editMode && (
        <div className="fixed top-0 left-0 right-0 z-[200] bg-[#002454] text-white px-4 py-2.5 shadow-lg flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
          <div className="flex items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Visual Edit Mode
            </span>
            {dirtyKeys.size > 0 && (
              <span className="rounded-full bg-amber-400/20 text-amber-200 px-2.5 py-0.5 text-xs font-semibold">
                Unsaved changes ({dirtyKeys.size})
              </span>
            )}
            {statusMessage && (
              <span className="text-xs text-emerald-300 font-semibold">
                {statusMessage}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/admin"
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 transition"
            >
              Dashboard
            </a>
            <button
              type="button"
              onClick={handleDiscard}
              disabled={saving}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 transition"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={() => handleSave(false)}
              disabled={saving || dirtyKeys.size === 0}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#B8D7FF] text-[#1C6BCF] hover:bg-[#A3CBFF] disabled:opacity-50 transition"
            >
              Save draft
            </button>
            <button
              type="button"
              onClick={() => handleSave(true)}
              disabled={saving}
              className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-[#1C6BCF] hover:bg-[#02449C] text-white disabled:opacity-50 transition"
            >
              {saving ? "Publishing…" : "Publish"}
            </button>
          </div>
        </div>
      )}

      {children}

      {isAdmin && (
        <button
          type="button"
          onClick={() => setEditMode(!editMode)}
          className="fixed bottom-4 left-4 z-[190] rounded-full bg-[#002454] text-white text-xs font-bold px-4 py-2.5 shadow-xl border border-white/20 hover:bg-[#1C6BCF] transition flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-[#4A97FD]" />
          {editMode ? "Exit edit mode" : "Edit page"}
        </button>
      )}

      {mediaOpen && (
        <div className="fixed inset-0 z-[250] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#002454]">Media Library</h3>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer px-3.5 py-2 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold hover:bg-[#02449C] transition">
                  Upload Image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setMediaOpen(false)}
                  className="text-slate-500 hover:text-slate-900 text-sm font-semibold px-2 py-1"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4">
              {mediaLoading ? (
                <p className="col-span-full text-sm text-slate-500">Loading media…</p>
              ) : mediaAssets.length === 0 ? (
                <p className="col-span-full text-sm text-slate-500">
                  No uploaded media yet. Upload an image above to get started.
                </p>
              ) : (
                mediaAssets.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      mediaCallback?.(asset.public_url, asset.alt_text, asset.focal_point);
                      setMediaOpen(false);
                    }}
                    className="group text-left rounded-xl border border-slate-200 overflow-hidden hover:border-[#1C6BCF] transition"
                  >
                    <div className="aspect-video bg-slate-100 relative overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.public_url}
                        alt={asset.alt_text || asset.filename}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                    </div>
                    <div className="p-2 text-xs truncate font-medium text-slate-700">
                      {asset.filename}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </VisualEditContext.Provider>
  );
}

export function EditableText<
  K extends CmsSectionKey,
  F extends keyof CmsSectionsMap[K],
>({
  section,
  field,
  as: Tag = "span",
  className = "",
  style,
}: {
  section: K;
  field: F;
  as?: "span" | "p" | "h1" | "h2" | "h3" | "div";
  className?: string;
  style?: React.CSSProperties;
}) {
  const ctx = useVisualEdit();
  const value = ctx ? String(ctx.sections[section][field] ?? "") : "";

  if (!ctx || !ctx.editMode) {
    return (
      <Tag className={className} style={style}>
        {value}
      </Tag>
    );
  }

  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        const text = e.currentTarget.textContent ?? "";
        if (text !== value) {
          ctx.updateField(
            section,
            field,
            text as CmsSectionsMap[K][F]
          );
        }
      }}
      onClick={(e: React.MouseEvent) => e.stopPropagation()}
      className={`${className} outline-dashed outline-2 outline-amber-400/80 hover:outline-amber-300 rounded cursor-text`}
      style={style}
    >
      {value}
    </Tag>
  );
}
