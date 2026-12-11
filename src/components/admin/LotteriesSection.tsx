"use client";

import { useState, type FormEvent } from "react";
import {
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { AdminLotteryItem } from "@/components/admin/types";

interface LotteriesSectionProps {
  lotteries: AdminLotteryItem[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, type?: "success" | "error") => void;
}

export function LotteriesSection({
  lotteries,
  loading,
  onRefresh,
  onNotify,
}: LotteriesSectionProps) {
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<AdminLotteryItem | null>(null);
  const [lotteryName, setLotteryName] = useState("");
  const [drawDate, setDrawDate] = useState("");
  const [ticketPrice, setTicketPrice] = useState("500");
  const [status, setStatus] = useState<"ACTIVE" | "COMPLETED">("ACTIVE");
  const [resultPublished, setResultPublished] = useState(false);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setSelected(null);
    setLotteryName("");
    const tomorrow = new Date(Date.now() + 86400000 * 7);
    setDrawDate(tomorrow.toISOString().slice(0, 16));
    setTicketPrice("500");
    setStatus("ACTIVE");
    setResultPublished(false);
    setModalMode("create");
  };

  const openEdit = (item: AdminLotteryItem) => {
    setSelected(item);
    setLotteryName(item.lotteryName);
    setDrawDate(new Date(item.drawDate).toISOString().slice(0, 16));
    setTicketPrice(String(item.ticketPrice));
    setStatus(item.status);
    setResultPublished(item.resultPublished);
    setModalMode("edit");
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url =
        modalMode === "create"
          ? "/api/admin/lotteries"
          : `/api/admin/lotteries/${selected?.id}`;
      const method = modalMode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lotteryName,
          drawDate: new Date(drawDate).toISOString(),
          ticketPrice: Number(ticketPrice),
          status,
          resultPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save lottery draw.", "error");
        return;
      }

      onNotify(
        modalMode === "create"
          ? "Lottery draw created."
          : "Lottery draw updated."
      );
      setModalMode(null);
      await onRefresh();
    } catch {
      onNotify("Network error while saving lottery.", "error");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item: AdminLotteryItem, finalizePending = false) => {
    try {
      const nextPublished = !item.resultPublished;
      const res = await fetch(`/api/admin/lotteries/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resultPublished: nextPublished,
          status: nextPublished ? "COMPLETED" : item.status,
          finalizePendingTickets: finalizePending,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to update publish state.", "error");
        return;
      }

      onNotify(
        nextPublished
          ? `Results published for "${item.lotteryName}".`
          : `Results hidden for "${item.lotteryName}".`
      );
      await onRefresh();
    } catch {
      onNotify("Network error updating publish status.", "error");
    }
  };

  const toggleStatus = async (item: AdminLotteryItem) => {
    try {
      const nextStatus = item.status === "ACTIVE" ? "COMPLETED" : "ACTIVE";
      const res = await fetch(`/api/admin/lotteries/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to toggle lottery status.", "error");
        return;
      }
      onNotify(`Draw marked as ${nextStatus}.`);
      await onRefresh();
    } catch {
      onNotify("Network error updating lottery status.", "error");
    }
  };

  const handleDelete = async (item: AdminLotteryItem) => {
    if (!window.confirm(`Delete lottery draw "${item.lotteryName}"?`)) return;
    try {
      const res = await fetch(`/api/admin/lotteries/${item.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to delete lottery.", "error");
        return;
      }
      onNotify("Lottery draw deleted.");
      await onRefresh();
    } catch {
      onNotify("Network error deleting lottery.", "error");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">Lottery Draws &amp; Publishing</h2>
          <p className="text-xs text-slate-500">
            Create draws, set ticket pricing, and publish or hide official results.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Create Lottery Draw</span>
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />
        </div>
      ) : lotteries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-400">
          No lottery draws found. Create your first lottery draw above.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {lotteries.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => toggleStatus(item)}
                        title="Click to toggle Active / Completed"
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                          item.status === "ACTIVE"
                            ? "bg-indigo-100 text-indigo-700"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {item.status}
                      </button>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.resultPublished
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.resultPublished ? "Published" : "Results Hidden"}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-slate-900">
                      {item.lotteryName}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      Draw Date: {formatDate(item.drawDate)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600 cursor-pointer"
                      title="Edit Draw"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      title="Delete Draw"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-4 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
                  <div>
                    <p className="text-slate-400">Price</p>
                    <p className="mt-0.5 font-mono font-bold text-slate-900">
                      {formatCurrency(item.ticketPrice)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Tickets</p>
                    <p className="mt-0.5 font-mono font-bold text-slate-900">
                      {item.ticketCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Winners</p>
                    <p className="mt-0.5 font-mono font-bold text-emerald-700">
                      {item.winnerCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Collections</p>
                    <p className="mt-0.5 font-mono font-bold text-indigo-700">
                      {formatCurrency(item.collections)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <button
                  onClick={() => togglePublish(item, false)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    item.resultPublished
                      ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                >
                  {item.resultPublished ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Hide Results</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Publish Results</span>
                    </>
                  )}
                </button>

                {!item.resultPublished && item.pendingCount > 0 && (
                  <button
                    onClick={() => togglePublish(item, true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Publish &amp; Finalize {item.pendingCount} Pending</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {modalMode === "create" ? "Create Lottery Draw" : "Edit Lottery Draw"}
              </h3>
              <button
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Lottery Name
                </label>
                <input
                  type="text"
                  required
                  value={lotteryName}
                  onChange={(e) => setLotteryName(e.target.value)}
                  placeholder="e.g. Grand Monsoon Bumper 2027"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Draw Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={drawDate}
                    onChange={(e) => setDrawDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Ticket Price ($)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={ticketPrice}
                    onChange={(e) => setTicketPrice(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Draw Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as "ACTIVE" | "COMPLETED")}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={resultPublished}
                      onChange={(e) => setResultPublished(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    />
                    <span>Publish Results</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{modalMode === "create" ? "Create Draw" : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
