"use client";

import React, { useState } from "react";
import type {
  BlogPostItem,
  FaqItem,
  ServiceItem,
  TestimonialItem,
} from "@/lib/cms-types";
import { MediaPickerField } from "./AdminMediaPicker";

const SERVICE_ICONS = [
  "pipe",
  "drain",
  "heater",
  "emergency",
  "bathtub",
  "droplet",
  "sewer",
  "filtration",
  "sump",
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function AdminServicesPanel({
  initialItems,
  onSaved,
}: {
  initialItems: ServiceItem[];
  onSaved: () => void;
}) {
  const [items, setItems] = useState<ServiceItem[]>(initialItems);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [saving, setSaving] = useState(false);

  const saveItem = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/collections/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        const { item } = await res.json();
        setItems((prev) =>
          prev.some((i) => i.id === item.id)
            ? prev.map((i) => (i.id === item.id ? item : i))
            : [...prev, item]
        );
        setEditing(null);
        onSaved();
      }
    } finally {
      setSaving(false);
    }
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setItems(copy);
    await fetch("/api/admin/collections/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reorder",
        orderedIds: copy.map((i) => i.id),
      }),
    });
    onSaved();
  };

  const removeItem = async (id: string) => {
    await fetch(`/api/admin/collections/services?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setItems((prev) => prev.filter((i) => i.id !== id));
    onSaved();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#002454]">Services</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: "",
              slug: "",
              title: "",
              short_description: "",
              icon: "pipe",
              cover_image: "",
              cover_image_alt: "",
              cover_focal_point: "50% 50%",
              body: "<p>Service details...</p>",
              seo_title: "",
              seo_description: "",
              sort_order: items.length + 1,
              published: true,
            })
          }
          className="px-4 py-2 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
        >
          + Add Service
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        {items.map((svc, idx) => (
          <div key={svc.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-bold text-sm text-[#002454]">
                {svc.title}{" "}
                {!svc.published && (
                  <span className="text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full ml-1">
                    Hidden
                  </span>
                )}
              </div>
              <div className="text-xs text-[#5E6870]">{svc.short_description}</div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                className="px-2 py-1 rounded border border-slate-200 cursor-pointer"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                className="px-2 py-1 rounded border border-slate-200 cursor-pointer"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => setEditing(svc)}
                className="px-3 py-1 rounded bg-[#B8D7FF] text-[#1C6BCF] font-bold cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => removeItem(svc.id)}
                className="px-2 py-1 text-[#E5484D] font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <h3 className="text-base font-bold text-[#002454]">
            {editing.id ? `Edit ${editing.title}` : "New Service"}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Title</label>
              <input
                type="text"
                value={editing.title}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Slug</label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) =>
                  setEditing({ ...editing, slug: slugify(e.target.value) })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">
              Short Description (tile)
            </label>
            <input
              type="text"
              value={editing.short_description}
              onChange={(e) =>
                setEditing({ ...editing, short_description: e.target.value })
              }
              className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">
                Icon (preset key, SVG markup, or image URL)
              </label>
              <div className="flex gap-2">
                <select
                  value={SERVICE_ICONS.includes(editing.icon) ? editing.icon : ""}
                  onChange={(e) =>
                    setEditing({ ...editing, icon: e.target.value })
                  }
                  className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
                >
                  <option value="">Custom SVG / URL</option>
                  {SERVICE_ICONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={editing.icon}
                  onChange={(e) =>
                    setEditing({ ...editing, icon: e.target.value })
                  }
                  className="flex-1 h-10 px-3 rounded-lg border border-slate-200 text-xs"
                />
              </div>
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={editing.published}
                  onChange={(e) =>
                    setEditing({ ...editing, published: e.target.checked })
                  }
                />
                Published
              </label>
            </div>
          </div>

          <MediaPickerField
            label="Cover Image"
            value={editing.cover_image}
            altValue={editing.cover_image_alt}
            focalValue={editing.cover_focal_point}
            onChangeUrl={(url) => setEditing({ ...editing, cover_image: url })}
            onChangeAlt={(alt) =>
              setEditing({ ...editing, cover_image_alt: alt })
            }
            onChangeFocal={(focal) =>
              setEditing({ ...editing, cover_focal_point: focal })
            }
          />

          <div>
            <label className="block text-xs font-bold mb-1">
              Page Body (HTML)
            </label>
            <textarea
              rows={6}
              value={editing.body}
              onChange={(e) => setEditing({ ...editing, body: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-200 text-xs font-mono"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveItem}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
            >
              {saving ? "Saving…" : "Save & Publish"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminBlogPanel({
  initialItems,
  onSaved,
}: {
  initialItems: BlogPostItem[];
  onSaved: () => void;
}) {
  const [items, setItems] = useState<BlogPostItem[]>(initialItems);
  const [editing, setEditing] = useState<BlogPostItem | null>(null);
  const [saving, setSaving] = useState(false);

  const savePost = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/collections/blog_posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        const { item } = await res.json();
        setItems((prev) =>
          prev.some((i) => i.id === item.id)
            ? prev.map((i) => (i.id === item.id ? item : i))
            : [item, ...prev]
        );
        setEditing(null);
        onSaved();
      }
    } finally {
      setSaving(false);
    }
  };

  const removePost = async (id: string) => {
    await fetch(
      `/api/admin/collections/blog_posts?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    setItems((prev) => prev.filter((i) => i.id !== id));
    onSaved();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#002454]">Blog Posts</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: "",
              slug: "",
              title: "",
              published_date: new Date().toISOString().slice(0, 10),
              excerpt: "",
              cover_image: "",
              cover_image_alt: "",
              cover_focal_point: "50% 50%",
              body: "<p>Write your plumbing tip article here...</p>",
              seo_title: "",
              seo_description: "",
              status: "published",
              scheduled_for: null,
            })
          }
          className="px-4 py-2 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
        >
          + New Post
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        {items.map((post) => (
          <div key={post.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-bold text-sm text-[#002454]">
                {post.title}{" "}
                <span className="ml-2 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {post.status}
                </span>
              </div>
              <div className="text-xs text-[#5E6870]">{post.published_date}</div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setEditing(post)}
                className="px-3 py-1 rounded bg-[#B8D7FF] text-[#1C6BCF] font-bold cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => removePost(post.id)}
                className="px-2 py-1 text-[#E5484D] font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <h3 className="text-base font-bold text-[#002454]">
            {editing.id ? "Edit Post" : "Create Blog Post"}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Title</label>
              <input
                type="text"
                value={editing.title}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Slug</label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) =>
                  setEditing({ ...editing, slug: slugify(e.target.value) })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Date</label>
              <input
                type="date"
                value={editing.published_date}
                onChange={(e) =>
                  setEditing({ ...editing, published_date: e.target.value })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Status</label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value as BlogPostItem["status"],
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Excerpt</label>
            <textarea
              rows={2}
              value={editing.excerpt}
              onChange={(e) =>
                setEditing({ ...editing, excerpt: e.target.value })
              }
              className="w-full p-3 rounded-lg border border-slate-200 text-sm"
            />
          </div>

          <MediaPickerField
            label="Cover Image"
            value={editing.cover_image}
            altValue={editing.cover_image_alt}
            focalValue={editing.cover_focal_point}
            onChangeUrl={(url) => setEditing({ ...editing, cover_image: url })}
            onChangeAlt={(alt) =>
              setEditing({ ...editing, cover_image_alt: alt })
            }
            onChangeFocal={(focal) =>
              setEditing({ ...editing, cover_focal_point: focal })
            }
          />

          <div>
            <label className="block text-xs font-bold mb-1">Body (HTML)</label>
            <textarea
              rows={8}
              value={editing.body}
              onChange={(e) => setEditing({ ...editing, body: e.target.value })}
              className="w-full p-3 rounded-lg border border-slate-200 text-xs font-mono"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={savePost}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
            >
              {saving ? "Saving…" : "Save Post"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminTestimonialsPanel({
  initialItems,
  onSaved,
}: {
  initialItems: TestimonialItem[];
  onSaved: () => void;
}) {
  const [items, setItems] = useState<TestimonialItem[]>(initialItems);
  const [editing, setEditing] = useState<TestimonialItem | null>(null);
  const [saving, setSaving] = useState(false);

  const saveItem = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/collections/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        const { item } = await res.json();
        setItems((prev) =>
          prev.some((i) => i.id === item.id)
            ? prev.map((i) => (i.id === item.id ? item : i))
            : [...prev, item]
        );
        setEditing(null);
        onSaved();
      }
    } finally {
      setSaving(false);
    }
  };

  const removeItem = async (id: string) => {
    await fetch(
      `/api/admin/collections/testimonials?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    setItems((prev) => prev.filter((i) => i.id !== id));
    onSaved();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#002454]">Testimonials</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: "",
              quote: "",
              name: "",
              source: "Review on Google",
              avatar: "",
              stars: 5,
              row_number: 1,
              sort_order: items.length + 1,
              published: true,
            })
          }
          className="px-4 py-2 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
        >
          + Add Testimonial
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        {items.map((t) => (
          <div key={t.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-bold text-sm text-[#002454]">
                {t.name} ·{" "}
                <span className="text-xs font-normal text-[#5E6870]">
                  {t.source} (Row {t.row_number})
                </span>
              </div>
              <div className="text-xs text-[#5E6870] line-clamp-1">{t.quote}</div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setEditing(t)}
                className="px-3 py-1 rounded bg-[#B8D7FF] text-[#1C6BCF] font-bold cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => removeItem(t.id)}
                className="px-2 py-1 text-[#E5484D] font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Customer name"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Review on Google"
              value={editing.source}
              onChange={(e) =>
                setEditing({ ...editing, source: e.target.value })
              }
              className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
            />
            <select
              value={editing.row_number}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  row_number: Number(e.target.value) === 2 ? 2 : 1,
                })
              }
              className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
            >
              <option value={1}>Row 1 (scrolls left)</option>
              <option value={2}>Row 2 (scrolls right)</option>
            </select>
          </div>

          <textarea
            rows={3}
            placeholder="Quote text"
            value={editing.quote}
            onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
            className="w-full p-3 rounded-lg border border-slate-200 text-sm"
          />

          <MediaPickerField
            label="Reviewer Avatar"
            value={editing.avatar}
            onChangeUrl={(url) => setEditing({ ...editing, avatar: url })}
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveItem}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminFaqsPanel({
  initialItems,
  onSaved,
}: {
  initialItems: FaqItem[];
  onSaved: () => void;
}) {
  const [items, setItems] = useState<FaqItem[]>(initialItems);
  const [editing, setEditing] = useState<FaqItem | null>(null);
  const [saving, setSaving] = useState(false);

  const saveItem = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/collections/faqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        const { item } = await res.json();
        setItems((prev) =>
          prev.some((i) => i.id === item.id)
            ? prev.map((i) => (i.id === item.id ? item : i))
            : [...prev, item]
        );
        setEditing(null);
        onSaved();
      }
    } finally {
      setSaving(false);
    }
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setItems(copy);
    await fetch("/api/admin/collections/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reorder",
        orderedIds: copy.map((i) => i.id),
      }),
    });
    onSaved();
  };

  const removeItem = async (id: string) => {
    await fetch(`/api/admin/collections/faqs?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setItems((prev) => prev.filter((i) => i.id !== id));
    onSaved();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#002454]">FAQs</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: "",
              question: "",
              answer: "",
              sort_order: items.length + 1,
              published: true,
              open_by_default: false,
            })
          }
          className="px-4 py-2 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
        >
          + Add FAQ
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        {items.map((faq, idx) => (
          <div key={faq.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-bold text-sm text-[#002454]">
                {faq.question}
              </div>
              <div className="text-xs text-[#5E6870] line-clamp-1">{faq.answer}</div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                className="px-2 py-1 rounded border border-slate-200 cursor-pointer"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                className="px-2 py-1 rounded border border-slate-200 cursor-pointer"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => setEditing(faq)}
                className="px-3 py-1 rounded bg-[#B8D7FF] text-[#1C6BCF] font-bold cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => removeItem(faq.id)}
                className="px-2 py-1 text-[#E5484D] font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <input
            type="text"
            placeholder="Question"
            value={editing.question}
            onChange={(e) =>
              setEditing({ ...editing, question: e.target.value })
            }
            className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
          />
          <textarea
            rows={3}
            placeholder="Answer"
            value={editing.answer}
            onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
            className="w-full p-3 rounded-lg border border-slate-200 text-sm"
          />
          <label className="inline-flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={editing.open_by_default}
              onChange={(e) =>
                setEditing({ ...editing, open_by_default: e.target.checked })
              }
            />
            Open by default
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveItem}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
            >
              {saving ? "Saving…" : "Save FAQ"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
