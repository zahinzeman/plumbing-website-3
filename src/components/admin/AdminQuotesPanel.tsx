"use client";

import React, { useEffect, useState } from "react";
import type { QuoteRequestItem } from "@/lib/cms-types";

export function AdminQuotesPanel({ serviceNames }: { serviceNames: string[] }) {
  const [quotes, setQuotes] = useState<QuoteRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<QuoteRequestItem | null>(null);
  const [saving, setSaving] = useState(false);

  const loadQuotes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (serviceFilter !== "all") params.set("service", serviceFilter);
      if (typeFilter !== "all") params.set("customerType", typeFilter);
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/admin/quotes?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setQuotes(json.quotes ?? []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (serviceFilter !== "all") params.set("service", serviceFilter);
    if (typeFilter !== "all") params.set("customerType", typeFilter);
    if (search.trim()) params.set("q", search.trim());

    fetch(`/api/admin/quotes?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : { quotes: [] }))
      .then((json) => {
        if (active) setQuotes(json.quotes ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, serviceFilter, typeFilter]);

  const handleSaveSelected = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/quotes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          status: selected.status,
          notes: selected.notes,
        }),
      });
      if (res.ok) {
        const { quote } = await res.json();
        setQuotes((prev) => prev.map((q) => (q.id === quote.id ? quote : q)));
        setSelected(quote);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#002454]">Quote Requests Inbox</h2>
          <p className="text-xs text-[#5E6870]">
            Track incoming residential and commercial quote submissions.
          </p>
        </div>
        <a
          href="/api/admin/quotes?format=csv"
          className="px-4 py-2 rounded-lg bg-[#B8D7FF] text-[#1C6BCF] hover:bg-[#A3CBFF] text-xs font-bold transition"
        >
          Export CSV
        </a>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap gap-3 items-center">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadQuotes()}
          placeholder="Search name, email, service…"
          className="h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex-1 min-w-[200px]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs"
        >
          <option value="all">All Types</option>
          <option value="residential">Residential</option>
          <option value="commercial">Commercial</option>
        </select>
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs"
        >
          <option value="all">All Services</option>
          {serviceNames.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={loadQuotes}
          className="h-9 px-3.5 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
        >
          Filter
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-[#5E6870]">
            <tr>
              <th className="py-3 px-4 font-bold">Date</th>
              <th className="py-3 px-4 font-bold">Customer</th>
              <th className="py-3 px-4 font-bold">Type</th>
              <th className="py-3 px-4 font-bold">Service</th>
              <th className="py-3 px-4 font-bold">Status</th>
              <th className="py-3 px-4 font-bold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500">
                  Loading quote requests…
                </td>
              </tr>
            ) : quotes.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500">
                  No matching quote requests yet.
                </td>
              </tr>
            ) : (
              quotes.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 whitespace-nowrap text-slate-600">
                    {new Date(q.created_at).toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#002454]">
                      {q.first_name} {q.last_name}
                    </div>
                    <div className="text-slate-500">{q.email}</div>
                  </td>
                  <td className="py-3 px-4 capitalize">{q.customer_type}</td>
                  <td className="py-3 px-4 font-medium">{q.service}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                        q.status === "new"
                          ? "bg-blue-100 text-[#1C6BCF]"
                          : q.status === "contacted"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {q.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(q)}
                      className="font-bold text-[#1C6BCF] hover:underline cursor-pointer"
                    >
                      View / Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-[260] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#002454]">
                  {selected.first_name} {selected.last_name}
                </h3>
                <p className="text-xs text-[#5E6870]">{selected.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs font-bold text-slate-500 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl">
              <div>
                <span className="text-slate-500 block">Service</span>
                <span className="font-bold text-[#002454]">{selected.service}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Customer Type</span>
                <span className="font-bold capitalize text-[#002454]">
                  {selected.customer_type}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Status</label>
              <select
                value={selected.status}
                onChange={(e) =>
                  setSelected({
                    ...selected,
                    status: e.target.value as QuoteRequestItem["status"],
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Internal Notes</label>
              <textarea
                rows={4}
                value={selected.notes}
                onChange={(e) =>
                  setSelected({ ...selected, notes: e.target.value })
                }
                className="w-full p-3 rounded-lg border border-slate-200 text-sm"
                placeholder="Call notes, scheduled window, technician assigned…"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleSaveSelected}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-[#1C6BCF] text-white text-xs font-bold cursor-pointer"
              >
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
