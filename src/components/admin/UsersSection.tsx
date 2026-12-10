"use client";

import { useState, type FormEvent } from "react";
import {
  Archive,
  Eye,
  Loader2,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { AdminUserItem } from "@/components/admin/types";

interface UsersSectionProps {
  users: AdminUserItem[];
  counts: { active: number; deleted: number };
  loading: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, type?: "success" | "error") => void;
}

export function UsersSection({
  users,
  counts,
  loading,
  search,
  onSearchChange,
  onRefresh,
  onNotify,
}: UsersSectionProps) {
  const [viewMode, setViewMode] = useState<"active" | "deleted">("active");
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUserItem | null>(null);
  const [detailUser, setDetailUser] = useState<AdminUserItem | null>(null);
  const [name, setName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [saving, setSaving] = useState(false);

  const visibleUsers = users.filter((u) =>
    viewMode === "deleted" ? Boolean(u.deletedAt) : !u.deletedAt
  );

  const openCreate = () => {
    setSelectedUser(null);
    setName("");
    setMobileNumber("");
    setModalMode("create");
  };

  const openEdit = (user: AdminUserItem) => {
    setSelectedUser(user);
    setName(user.name);
    setMobileNumber(user.mobileNumber);
    setModalMode("edit");
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url =
        modalMode === "create"
          ? "/api/admin/users"
          : `/api/admin/users/${selectedUser?.id}`;
      const method = modalMode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, mobileNumber }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save user.", "error");
        return;
      }

      onNotify(
        modalMode === "create" ? "User added successfully." : "User updated successfully."
      );
      setModalMode(null);
      await onRefresh();
    } catch {
      onNotify("Network error while saving user.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSoftDelete = async (user: AdminUserItem) => {
    if (
      !window.confirm(
        `Soft-delete "${user.name}" (${user.mobileNumber})? Their ${user.ticketCount} ticket(s) and audit history will be preserved, and you can restore them anytime from Deleted Users.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to soft-delete user.", "error");
        return;
      }
      onNotify(`"${user.name}" moved to Deleted Users (soft-deleted).`);
      await onRefresh();
    } catch {
      onNotify("Network error while soft-deleting user.", "error");
    }
  };

  const handleRestore = async (user: AdminUserItem) => {
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "RESTORE" }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to restore user.", "error");
        return;
      }
      onNotify(`"${user.name}" restored to Active Users.`);
      await onRefresh();
    } catch {
      onNotify("Network error while restoring user.", "error");
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setViewMode("active")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                viewMode === "active"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>Active Users</span>
              <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] text-indigo-700">
                {counts.active}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("deleted")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                viewMode === "deleted"
                  ? "bg-white text-rose-700 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Archive className="h-3.5 w-3.5" />
              <span>Deleted</span>
              <span className="rounded bg-rose-50 px-1.5 py-0.5 font-mono text-[10px] text-rose-700">
                {counts.deleted}
              </span>
            </button>
          </div>

          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by Name, Mobile Number, or Ticket Number..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add New User</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Customer Name</th>
                <th className="px-5 py-3.5">Mobile Number</th>
                <th className="px-5 py-3.5">Tickets</th>
                <th className="px-5 py-3.5">Total Spent</th>
                <th className="px-5 py-3.5">Total Won</th>
                <th className="px-5 py-3.5">
                  {viewMode === "deleted" ? "Deleted At" : "Registered"}
                </th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />
                  </td>
                </tr>
              ) : visibleUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    {viewMode === "deleted"
                      ? "No soft-deleted users."
                      : "No active users found matching your filter."}
                  </td>
                </tr>
              ) : (
                visibleUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span>{u.name}</span>
                        {u.deletedAt && (
                          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700 ring-1 ring-rose-200">
                            Soft Deleted
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-700">{u.mobileNumber}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        {u.ticketCount} ticket{u.ticketCount === 1 ? "" : "s"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-700">
                      {formatCurrency(u.totalSpent)}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-emerald-700">
                      {u.totalWon > 0 ? formatCurrency(u.totalWon) : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {u.deletedAt ? formatDate(u.deletedAt) : formatDate(u.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setDetailUser(u)}
                          title="View Complete User Info"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {!u.deletedAt ? (
                          <>
                            <button
                              onClick={() => openEdit(u)}
                              title="Edit User"
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-50 hover:text-amber-600 cursor-pointer"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleSoftDelete(u)}
                              title="Soft Delete User"
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleRestore(u)}
                            title="Restore User"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Restore</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {modalMode === "create" ? "Add New User" : "Edit User Details"}
              </h3>
              <button
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                />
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
                  <span>{modalMode === "create" ? "Create User" : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete User Info Modal */}
      {detailUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{detailUser.name}</h3>
                    {detailUser.deletedAt && (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                        Soft Deleted
                      </span>
                    )}
                  </div>
                  <p className="flex items-center gap-1.5 text-xs font-mono text-slate-500">
                    <Phone className="h-3.5 w-3.5" />
                    {detailUser.mobileNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDetailUser(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-medium uppercase text-slate-500">Tickets</p>
                <p className="mt-1 text-lg font-bold text-slate-900 font-mono">
                  {detailUser.ticketCount}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-medium uppercase text-slate-500">Total Spent</p>
                <p className="mt-1 text-lg font-bold text-slate-900 font-mono">
                  {formatCurrency(detailUser.totalSpent)}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3">
                <p className="text-[11px] font-medium uppercase text-emerald-700">Total Won</p>
                <p className="mt-1 text-lg font-bold text-emerald-700 font-mono">
                  {formatCurrency(detailUser.totalWon)}
                </p>
              </div>
            </div>

            <h4 className="mt-6 mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Owned Tickets ({detailUser.tickets.length})
            </h4>

            {detailUser.tickets.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
                This user does not have any tickets assigned yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {detailUser.tickets.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 text-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-indigo-700">
                          {t.ticketNumber}
                        </span>
                        <span className="text-xs text-slate-400">
                          Lottery #: {t.assignedLotteryNumber || "Unassigned"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{t.lotteryName}</p>
                    </div>
                    <div className="text-right">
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
                      {t.winningAmount > 0 && (
                        <p className="mt-1 font-mono text-xs font-bold text-emerald-700">
                          Prize: {formatCurrency(t.winningAmount)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
