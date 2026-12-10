"use client";

import { useState, type FormEvent } from "react";
import {
  Loader2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type {
  AdminLotteryItem,
  AdminTicketItem,
  AdminUserItem,
} from "@/components/admin/types";

interface TicketsSectionProps {
  tickets: AdminTicketItem[];
  users: AdminUserItem[];
  lotteries: AdminLotteryItem[];
  loading: boolean;
  search: string;
  lotteryFilter: string;
  statusFilter: string;
  onSearchChange: (v: string) => void;
  onLotteryFilterChange: (v: string) => void;
  onStatusFilterChange: (v: string) => void;
  onRefresh: () => Promise<void>;
  onSelectForWinner: (ticket: AdminTicketItem) => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
}

export function TicketsSection({
  tickets,
  users,
  lotteries,
  loading,
  search,
  lotteryFilter,
  statusFilter,
  onSearchChange,
  onLotteryFilterChange,
  onStatusFilterChange,
  onRefresh,
  onSelectForWinner,
  onNotify,
}: TicketsSectionProps) {
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<AdminTicketItem | null>(null);
  const [ticketNumber, setTicketNumber] = useState("");
  const [userId, setUserId] = useState("");
  const [lotteryId, setLotteryId] = useState("");
  const [ticketPrice, setTicketPrice] = useState("");
  const [assignedLotteryNumber, setAssignedLotteryNumber] = useState("");
  const [saving, setSaving] = useState(false);
  const [duesAmount, setDuesAmount] = useState("");
  const [duesReason, setDuesReason] = useState("");
  const [pendingMap, setPendingMap] = useState<
    Record<string, { ticket: string; amount: string }>
  >({});
  const [savingUserId, setSavingUserId] = useState<string | null>(null);

  const getPendingValues = (u: AdminUserItem) => {
    if (pendingMap[u.id]) return pendingMap[u.id];
    return {
      ticket: u.pendingPaymentTicket ?? "",
      amount:
        u.pendingPaymentAmount !== null && u.pendingPaymentAmount !== undefined
          ? String(u.pendingPaymentAmount)
          : "",
    };
  };

  const handleSavePendingPayment = async (u: AdminUserItem) => {
    const vals = getPendingValues(u);
    setSavingUserId(u.id);
    try {
      const res = await fetch(`/api/admin/users/${u.id}/pending-payment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pendingPaymentTicket: vals.ticket || null,
          pendingPaymentAmount: vals.amount === "" ? null : Number(vals.amount),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save pending payment.", "error");
        return;
      }
      onNotify(`Pending payment updated for ${u.name}.`);
      await onRefresh();
    } catch {
      onNotify("Network error while saving pending payment.", "error");
    } finally {
      setSavingUserId(null);
    }
  };

  const generateTicketNumber = () => {
    const rand = Math.floor(1000 + Math.random() * 9000);
    setTicketNumber(`LV-${new Date().getFullYear()}-${rand}`);
  };

  const openCreate = () => {
    setSelectedTicket(null);
    generateTicketNumber();
    const defaultUser = users[0]?.id ?? "";
    const defaultLottery = lotteries[0];
    setUserId(defaultUser);
    setLotteryId(defaultLottery?.id ?? "");
    setTicketPrice(defaultLottery ? String(defaultLottery.ticketPrice) : "500");
    setAssignedLotteryNumber("");
    setModalMode("create");
  };

  const openEdit = (ticket: AdminTicketItem) => {
    setSelectedTicket(ticket);
    setTicketNumber(ticket.ticketNumber);
    setUserId(ticket.userId);
    setLotteryId(ticket.lotteryId);
    setTicketPrice(String(ticket.ticketPrice));
    setAssignedLotteryNumber(ticket.assignedLotteryNumber ?? "");
    const ticketUser = users.find((u) => u.id === ticket.userId);
    setDuesAmount(
      ticketUser?.pendingPaymentAmount !== null && ticketUser?.pendingPaymentAmount !== undefined
        ? String(ticketUser.pendingPaymentAmount)
        : ""
    );
    setDuesReason(ticketUser?.pendingPaymentTicket ?? "");
    setModalMode("edit");
  };

  const handleLotterySelect = (nextLotteryId: string) => {
    setLotteryId(nextLotteryId);
    const found = lotteries.find((l) => l.id === nextLotteryId);
    if (found && modalMode === "create") {
      setTicketPrice(String(found.ticketPrice));
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url =
        modalMode === "create"
          ? "/api/admin/tickets"
          : `/api/admin/tickets/${selectedTicket?.id}`;
      const method = modalMode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketNumber,
          userId,
          lotteryId,
          ticketPrice: Number(ticketPrice),
          assignedLotteryNumber: assignedLotteryNumber.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save ticket.", "error");
        return;
      }

      if (userId) {
        await fetch(`/api/admin/users/${userId}/pending-payment`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pendingPaymentTicket: duesReason || null,
            pendingPaymentAmount: duesAmount === "" ? null : Number(duesAmount),
          }),
        });
      }

      onNotify(
        modalMode === "create"
          ? "Ticket created and assigned."
          : "Ticket details updated."
      );
      setModalMode(null);
      await onRefresh();
    } catch {
      onNotify("Network error while saving ticket.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ticket: AdminTicketItem) => {
    if (!window.confirm(`Delete ticket "${ticket.ticketNumber}"?`)) return;
    try {
      const res = await fetch(`/api/admin/tickets/${ticket.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to delete ticket.", "error");
        return;
      }
      onNotify("Ticket deleted.");
      await onRefresh();
    } catch {
      onNotify("Network error while deleting ticket.", "error");
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters & Create Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search ticket #, lottery #, user, or mobile..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={lotteryFilter}
            onChange={(e) => onLotteryFilterChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Lottery Draws</option>
            {lotteries.map((l) => (
              <option key={l.id} value={l.id}>
                {l.lotteryName}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="WINNER">Winner</option>
            <option value="NOT_WINNER">Not Winner</option>
          </select>
        </div>

        <button
          onClick={openCreate}
          disabled={users.length === 0 || lotteries.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Create Ticket</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Ticket #</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Lottery Draw</th>
                <th className="px-5 py-3.5">Assigned Lottery #</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Prize</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-slate-400">
                    No tickets match your filters.
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-bold text-indigo-700">
                      {t.ticketNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{t.user.name}</p>
                      <p className="font-mono text-xs text-slate-500">{t.user.mobileNumber}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800">{t.lottery.lotteryName}</p>
                      <p className="text-[11px] text-slate-400">
                        {t.lottery.resultPublished ? "Published" : "Unpublished"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-700">
                      {t.assignedLotteryNumber || (
                        <span className="text-slate-400 italic">Not assigned</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-700">
                      {formatCurrency(t.ticketPrice)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          t.status === "WINNER"
                            ? "bg-emerald-100 text-emerald-800"
                            : t.status === "NOT_WINNER"
                              ? "bg-slate-200 text-slate-700"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-emerald-700">
                      {t.status === "WINNER" && t.winner?.isWinner
                        ? formatCurrency(t.winner.winningAmount)
                        : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onSelectForWinner(t)}
                          title="Manage Winner Result"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 cursor-pointer"
                        >
                          <Trophy className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEdit(t)}
                          title="Edit Ticket"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-50 hover:text-amber-600 cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(t)}
                          title="Delete Ticket"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {modalMode === "create" ? "Create & Assign Ticket" : "Edit Ticket"}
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
                  Ticket Number
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    required
                    readOnly={modalMode === "edit"}
                    value={ticketNumber}
                    onChange={(e) => setTicketNumber(e.target.value.toUpperCase())}
                    placeholder="LV-2026-1005"
                    className={`flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-indigo-500 focus:outline-none ${
                      modalMode === "edit" ? "bg-slate-100 text-slate-500 cursor-not-allowed" : ""
                    }`}
                  />
                  {modalMode === "create" && (
                    <button
                      type="button"
                      onClick={generateTicketNumber}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                      Auto
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Assign to User
                </label>
                <select
                  required
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.mobileNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Lottery Draw
                </label>
                <select
                  required
                  value={lotteryId}
                  onChange={(e) => handleLotterySelect(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {lotteries.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.lotteryName} ({formatCurrency(l.ticketPrice)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Ticket Price (₹)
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
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Assigned Lottery #
                  </label>
                  <input
                    type="text"
                    value={assignedLotteryNumber}
                    onChange={(e) => setAssignedLotteryNumber(e.target.value.toUpperCase())}
                    placeholder="e.g. GM-9042"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-amber-900">
                    Dues Payment (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={duesAmount}
                    onChange={(e) => setDuesAmount(e.target.value)}
                    placeholder="e.g. 500"
                    className="mt-1.5 w-full rounded-xl border border-amber-300 bg-white px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-amber-900">
                    Dues Reason
                  </label>
                  <select
                    value={duesReason}
                    onChange={(e) => setDuesReason(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="">-- Select Reason --</option>
                    <option value="GST">GST </option>
                    <option value="Income Tax payment ">Income Tax payment </option>
                    <option value="Capital Gains Tax">Capital Gains Tax</option>
                    <option value="TDS">TDS (Tax Deducted at Source)</option>
                    <option value="STT">STT (Securities Transaction Tax)</option>
                    <option value="Professional Tax">Outstanding Professional Tax</option>
                  </select>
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
                  <span>{modalMode === "create" ? "Create Ticket" : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Pending Payment Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
          <h3 className="text-sm font-bold text-slate-900">User Pending Payment</h3>
          <p className="text-xs text-slate-500">
            Select a ticket and enter a custom pending amount for any user. It will immediately appear at the top of their dashboard.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Ticket (Dropdown)</th>
                <th className="px-5 py-3">Pending Amount (₹)</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-xs text-slate-400">
                    No active users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const vals = getPendingValues(u);
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <div className="font-semibold text-slate-900">{u.name}</div>
                        <div className="text-xs font-mono text-slate-500">{u.mobileNumber}</div>
                      </td>
                      <td className="px-5 py-3">
                        <select
                          value={vals.ticket}
                          onChange={(e) =>
                            setPendingMap((prev) => ({
                              ...prev,
                              [u.id]: { ...vals, ticket: e.target.value },
                            }))
                          }
                          className="w-full min-w-[180px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                        >
                          <option value="">-- Select Ticket (Optional) --</option>
                          {tickets.map((t) => (
                            <option key={t.id} value={`${t.ticketNumber} (${t.lotteryName})`}>
                              {t.ticketNumber} — {t.lotteryName}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="e.g. 500"
                          value={vals.amount}
                          onChange={(e) =>
                            setPendingMap((prev) => ({
                              ...prev,
                              [u.id]: { ...vals, amount: e.target.value },
                            }))
                          }
                          className="w-32 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
                        />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          disabled={savingUserId === u.id}
                          onClick={() => handleSavePendingPayment(u)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                        >
                          {savingUserId === u.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                          Save
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
