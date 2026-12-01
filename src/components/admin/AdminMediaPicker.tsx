"use client";

import React, { useEffect, useState } from "react";
import type { MediaAssetItem } from "@/lib/cms-types";

export function MediaPickerField({
  label,
  value,
  altValue,
  focalValue,
  onChangeUrl,
  onChangeAlt,
  onChangeFocal,
}: {
  label: string;
  value: string;
  altValue?: string;
  focalValue?: string;
  onChangeUrl: (url: string) => void;
  onChangeAlt?: (alt: string) => void;
  onChangeFocal?: (focal: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/70 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#071312]">{label}</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-xs font-bold text-[#1C6BCF] hover:underline cursor-pointer"
        >
          Choose / Upload
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-20 h-14 rounded-lg overflow-hidden bg-slate-200 shrink-0 border border-slate-200">
          {value && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={altValue || label}
              className="w-full h-full object-cover"
              style={{ objectPosition: focalValue || "50% 50%" }}
            />
          )}
        </div>
        <div className="flex-1 flex flex-col gap-1.5 min-w-0">
          <input
            type="text"
            value={value}
            onChange={(e) => onChangeUrl(e.target.value)}
            placeholder="Image URL"
            className="w-full h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-xs text-[#002454]"
          />
          {onChangeAlt && (
            <input
              type="text"
              value={altValue || ""}
              onChange={(e) => onChangeAlt(e.target.value)}
              placeholder="Alt text"
              className="w-full h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-xs text-[#5E6870]"
            />
          )}
          {onChangeFocal && (
            <input
              type="text"
              value={focalValue || "50% 50%"}
              onChange={(e) => onChangeFocal(e.target.value)}
              placeholder="Focal point (e.g. 50% 50%)"
              className="w-full h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-xs text-[#5E6870]"
            />
          )}
        </div>
      </div>

      {open && (
        <MediaLibraryModal
          onClose={() => setOpen(false)}
          onSelect={(asset) => {
            onChangeUrl(asset.public_url);
            if (onChangeAlt && asset.alt_text) onChangeAlt(asset.alt_text);
            if (onChangeFocal && asset.focal_point) {
              onChangeFocal(asset.focal_point);
            }
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

export function MediaLibraryModal({
  onSelect,
  onClose,
}: {
  onSelect?: (asset: MediaAssetItem) => void;
  onClose?: () => void;
}) {
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<MediaAssetItem | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/media")
      .then((res) => (res.ok ? res.json() : { assets: [] }))
      .then((json) => {
        if (active) setAssets(json.assets ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const uploadFile = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Upload failed");
        return;
      }
      if (json.asset) {
        setAssets((prev) => [json.asset, ...prev]);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMeta = async () => {
    if (!editing) return;
    const res = await fetch("/api/admin/media", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        alt_text: editing.alt_text,
        focal_point: editing.focal_point,
      }),
    });
    if (res.ok) {
      const { asset } = await res.json();
      setAssets((prev) => prev.map((a) => (a.id === asset.id ? asset : a)));
      setEditing(null);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setAssets((prev) => prev.filter((a) => a.id !== id));
    if (editing?.id === id) setEditing(null);
  };

  const inner = (
    <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden border border-slate-200 shadow-xl">
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-[#002454]">Media Library</h3>
          <p className="text-xs text-[#5E6870]">
            JPG, PNG, WebP, or SVG up to 8 MB. Responsive WebP sizes generated automatically.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="cursor-pointer px-4 py-2 rounded-lg bg-[#1C6BCF] hover:bg-[#02449C] text-white text-xs font-bold transition">
            {uploading ? "Uploading…" : "Upload Image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadFile(f);
              }}
            />
          </label>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Close
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mx-6 mt-4 rounded-lg bg-red-50 text-[#E5484D] text-xs font-medium px-3 py-2">
          {error}
        </div>
      )}

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) uploadFile(f);
        }}
        className="p-6 overflow-y-auto flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
      >
        {loading ? (
          <p className="col-span-full text-sm text-slate-500">Loading media…</p>
        ) : assets.length === 0 ? (
          <div className="col-span-full border-2 border-dashed border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            Drag and drop an image here, or click Upload Image above.
          </div>
        ) : (
          assets.map((asset) => (
            <div
              key={asset.id}
              className="rounded-xl border border-slate-200 overflow-hidden bg-white flex flex-col"
            >
              <div
                onClick={() => (onSelect ? onSelect(asset) : setEditing(asset))}
                className="aspect-video bg-slate-100 relative overflow-hidden cursor-pointer group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.public_url}
                  alt={asset.alt_text || asset.filename}
                  className="w-full h-full object-cover group-hover:scale-105 transition"
                  style={{ objectPosition: asset.focal_point || "50% 50%" }}
                />
              </div>
              <div className="p-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-slate-700">
                  {asset.filename}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onSelect && (
                    <button
                      type="button"
                      onClick={() => onSelect(asset)}
                      className="text-[#1C6BCF] font-bold hover:underline cursor-pointer"
                    >
                      Use
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditing(asset)}
                    className="text-slate-600 font-semibold hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {editing && (
        <div className="border-t border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 w-full">
            <div
              className="w-24 h-16 rounded-lg overflow-hidden relative bg-slate-200 shrink-0 cursor-crosshair border border-slate-300"
              title="Click to set focal point"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                setEditing({ ...editing, focal_point: `${x}% ${y}%` });
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={editing.public_url}
                alt={editing.alt_text}
                className="w-full h-full object-cover"
                style={{ objectPosition: editing.focal_point }}
              />
            </div>
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={editing.alt_text}
                onChange={(e) =>
                  setEditing({ ...editing, alt_text: e.target.value })
                }
                placeholder="Alt text"
                className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={editing.focal_point}
                onChange={(e) =>
                  setEditing({ ...editing, focal_point: e.target.value })
                }
                placeholder="Focal point (click thumbnail)"
                className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleDelete(editing.id)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-[#E5484D] hover:bg-red-50 cursor-pointer"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={handleSaveMeta}
              className="px-3.5 py-1.5 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
            >
              Save metadata
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (!onClose) return inner;

  return (
    <div className="fixed inset-0 z-[260] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      {inner}
    </div>
  );
}
