"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Loader2,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { AdminAuditLogItem, AdminTicketItem } from "@/components/admin/types";

interface WinnersSectionProps {
  tickets: AdminTicketItem[];
  auditLogs: AdminAuditLogItem[];
  preselectedTicketId: string | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, type?: "success" | "error") => void;
}

export function WinnersSection({
  tickets,
  auditLogs,
  preselectedTicketId,
  onRefresh,
  onNotify,
}: WinnersSectionProps) {
  const initialTicket = preselectedTicketId
    ? tickets.find((t) => t.id === preselectedTicketId) ?? null
    : null;

  const [ticketQuery, setTicketQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(preselectedTicketId ?? "");
  const [assignedLotteryNumber, setAssignedLotteryNumber] = useState(
    initialTicket?.assignedLotteryNumber ?? ""
  );
  const [isWinner, setIsWinner] = useState(
    initialTicket?.status === "NOT_WINNER" ? false : true
  );
  const [winningAmount, setWinningAmount] = useState(
    initialTicket?.status === "WINNER" && initialTicket.winner?.isWinner
      ? String(initialTicket.winner.winningAmount)
      : ""
  );
  const [publishLotteryResult, setPublishLotteryResult] = useState(true);
  const [saving, setSaving] = useState(false);

  const selectedTicket = tickets.find((t) => t.id === selectedId) ?? null;

  const handleSelectTicket = (ticket: AdminTicketItem) => {
    setSelectedId(ticket.id);
    setAssignedLotteryNumber(ticket.assignedLotteryNumber ?? "");
    const currentlyWinner =
      ticket.status === "WINNER" && ticket.winner?.isWinner === true;
    setIsWinner(ticket.status === "NOT_WINNER" ? false : true);
    setWinningAmount(
      currentlyWinner && ticket.winner ? String(ticket.winner.winningAmount) : ""
    );
    setPublishLotteryResult(true);
  };

  const matchingTickets = tickets.filter((t) => {
    const q = ticketQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      t.ticketNumber.toLowerCase().includes(q) ||
      (t.assignedLotteryNumber ?? "").toLowerCase().includes(q) ||
      t.user.name.toLowerCase().includes(q) ||
      t.user.mobileNumber.includes(q)
    );
  });

  const handleSaveAndPublish = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) {
      onNotify("Please select a ticket first.", "error");
      return;
    }

    const numericPrize = isWinner ? Number(winningAmount) : 0;
    if (isWinner && (!Number.isFinite(numericPrize) || numericPrize <= 0)) {
      onNotify("Enter a valid winning prize amount greater than 0.", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/winners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: selectedTicket.id,
          assignedLotteryNumber: assignedLotteryNumber.trim() || null,
          isWinner,
          winningAmount: numericPrize,
          publishLotteryResult,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save winner assignment.", "error");
        return;
      }

      onNotify(
        isWinner
          ? `Winner assigned & saved for ${selectedTicket.ticketNumber}!`
          : `Ticket ${selectedTicket.ticketNumber} marked as Not Winner.`
      );
      await onRefresh();
    } catch {
      onNotify("Network error while saving winner result.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleRevokeToPending = async () => {
    if (!selectedTicket) return;
    if (
      !window.confirm(
        `Revoke result assignment for "${selectedTicket.ticketNumber}" and revert to PENDING?`
      )
    ) {
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/winners?ticketId=${encodeURIComponent(selectedTicket.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to revoke assignment.", "error");
        return;
      }
      onNotify(`Assignment revoked. ${selectedTicket.ticketNumber} is now PENDING.`);
      await onRefresh();
    } catch {
      onNotify("Network error while revoking assignment.", "error");
    } finally {
      setSaving(false);
    }
  };

  const winnerLogs = auditLogs.filter((l) => l.entityType === "Winner").slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Step 1 & 2: Search & Select Ticket */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col">
          <div className="mb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              Step 1 &amp; 2
            </span>
            <h3 className="text-base font-bold text-slate-900">
              Search &amp; Select Ticket
            </h3>
            <p className="text-xs text-slate-500">
              Locate a ticket by Ticket Number, Lottery #, or Customer.
            </p>
          </div>

          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={ticketQuery}
              onChange={(e) => setTicketQuery(e.target.value)}
              placeholder="Search Ticket Number (e.g. LV-2026-1001)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex-1 max-h-[420px] overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200">
            {matchingTickets.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No tickets match &ldquo;{ticketQuery}&rdquo;.
              </div>
            ) : (
              matchingTickets.map((t) => {
                const active = t.id === selectedId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTicket(t)}
                    className={`w-full text-left p-3.5 transition-colors cursor-pointer ${
                      active
                        ? "bg-indigo-50/90 ring-1 ring-inset ring-indigo-300"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-slate-900">
                        {t.ticketNumber}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          t.status === "WINNER"
                            ? "bg-emerald-100 text-emerald-800"
                            : t.status === "NOT_WINNER"
                              ? "bg-slate-200 text-slate-700"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {t.user.name} &bull; {t.lottery.lotteryName}
                      </span>
                      {t.winner?.isWinner && (
                        <span className="font-mono font-bold text-emerald-700">
                          {formatCurrency(t.winner.winningAmount)} 
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Steps 3-6: Assign Lottery Number, Winner/Not Winner, Prize & Publish */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          {!selectedTicket ? (
            <div className="flex h-full min-h-[340px] flex-col items-center justify-center text-center p-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
                <Trophy className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Select a Ticket to Manage Result
              </h3>
              <p className="mt-1.5 max-w-sm text-xs text-slate-500">
                Choose a ticket from the search list on the left to assign a lottery number, mark
                it as Winner or Not Winner, set prize money, or revoke an existing award.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSaveAndPublish} className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    Steps 3 &ndash; 6 &bull; Winner Control
                  </span>
                  <h3 className="mt-0.5 text-lg font-bold text-slate-900 font-mono">
                    {selectedTicket.ticketNumber}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Holder: <strong className="text-slate-800">{selectedTicket.user.name}</strong> (
                    {selectedTicket.user.mobileNumber}) &bull; Draw:{" "}
                    <strong className="text-slate-800">{selectedTicket.lottery.lotteryName}</strong>
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      selectedTicket.lottery.resultPublished
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {selectedTicket.lottery.resultPublished
                      ? "Draw Published"
                      : "Draw Unpublished"}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Assigned Lottery Number
                </label>
                <input
                  type="text"
                  value={assignedLotteryNumber}
                  onChange={(e) => setAssignedLotteryNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. GM-8842"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                  Result Decision
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIsWinner(true)}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-bold transition cursor-pointer ${
                      isWinner
                        ? "border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Trophy className="h-4 w-4" />
                    <span>Mark as Winner</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsWinner(false);
                      setWinningAmount("0");
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-bold transition cursor-pointer ${
                      !isWinner
                        ? "border-slate-700 bg-slate-100 text-slate-900 ring-2 ring-slate-400/20"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <XCircle className="h-4 w-4" />
                    <span>Mark Not Winner</span>
                  </button>
                </div>
              </div>

              {isWinner && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Winning Prize Amount ($)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required={isWinner}
                    value={winningAmount}
                    onChange={(e) => setWinningAmount(e.target.value)}
                    placeholder="e.g. 250000"
                    className="mt-1.5 w-full rounded-xl border border-emerald-300 bg-emerald-50/30 px-3.5 py-2.5 font-mono text-base font-bold text-emerald-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={publishLotteryResult}
                    onChange={(e) => setPublishLotteryResult(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-xs text-slate-700 leading-relaxed">
                    <strong>Publish draw results immediately</strong> so the user&apos;s public
                    Lottery Dashboard reflects this status right away.
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {selectedTicket.status !== "PENDING" ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleRevokeToPending}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Revoke Assignment (Reset to Pending)</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <ShieldAlert className="h-4 w-4" />
                    All winner changes are logged automatically.
                  </span>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 hover:brightness-110 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <span>Save &amp; Publish Result</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Winner Assignment Audit History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-4 w-4 text-amber-500" />
          <h3 className="text-base font-bold text-slate-900">
            Winner Change &amp; Revocation Audit Trail
          </h3>
        </div>
        {winnerLogs.length === 0 ? (
          <p className="text-sm text-slate-400">No winner assignments logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="py-2.5 pr-4">Timestamp</th>
                  <th className="py-2.5 pr-4">Action</th>
                  <th className="py-2.5 pr-4">Admin</th>
                  <th className="py-2.5 pr-4">Previous</th>
                  <th className="py-2.5">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {winnerLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 pr-4 font-mono text-slate-500 whitespace-nowrap">
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono font-semibold ${
                          log.action.includes("REVOKE")
                            ? "bg-rose-50 text-rose-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{log.adminEmail}</td>
                    <td className="py-3 pr-4 font-mono text-[11px] text-slate-500">
                      {log.previousData ? JSON.stringify(log.previousData) : "—"}
                    </td>
                    <td className="py-3 font-mono text-[11px] text-slate-800">
                      {log.newData ? JSON.stringify(log.newData) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
