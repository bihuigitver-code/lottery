"use client";

import {
  Clock,
  DollarSign,
  History,
  Ticket,
  Trophy,
  Users,
  Wallet,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";

export interface OverviewData {
  stats: {
    totalUsers: number;
    totalTickets: number;
    totalCollections: number;
    totalWinners: number;
    totalPrizeMoney: number;
    pendingResults: number;
  };
  statusDistribution: {
    winners: number;
    notWinners: number;
    pending: number;
  };
  lotteryBreakdown: Array<{
    id: string;
    lotteryName: string;
    drawDate: string;
    status: "ACTIVE" | "COMPLETED";
    resultPublished: boolean;
    ticketCount: number;
    collections: number;
    winnerCount: number;
    prizeMoney: number;
  }>;
  recentAuditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string;
    adminEmail: string;
    createdAt: string;
    newData: unknown;
  }>;
}

export function OverviewSection({
  data,
  loading,
}: {
  data: OverviewData | null;
  loading: boolean;
}) {
  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      </div>
    );
  }

  const cards = [
    {
      label: "Total Registered Users",
      value: data.stats.totalUsers.toLocaleString(),
      icon: Users,
      accent: "bg-indigo-50 text-indigo-600",
      sub: "Active ticket holders",
    },
    {
      label: "Total Tickets",
      value: data.stats.totalTickets.toLocaleString(),
      icon: Ticket,
      accent: "bg-violet-50 text-violet-600",
      sub: "Issued across all draws",
    },
    {
      label: "Total Lottery Collections",
      value: formatCurrency(data.stats.totalCollections),
      icon: Wallet,
      accent: "bg-sky-50 text-sky-600",
      sub: "Gross ticket revenue",
    },
    {
      label: "Total Winners",
      value: data.stats.totalWinners.toLocaleString(),
      icon: Trophy,
      accent: "bg-emerald-50 text-emerald-600",
      sub: "Admin-assigned winners",
    },
    {
      label: "Total Prize Money",
      value: formatCurrency(data.stats.totalPrizeMoney),
      icon: DollarSign,
      accent: "bg-amber-50 text-amber-600",
      sub: "Allocated winning payouts",
    },
    {
      label: "Pending Results",
      value: data.stats.pendingResults.toLocaleString(),
      icon: Clock,
      accent: "bg-rose-50 text-rose-600",
      sub: "Unpublished or unassigned",
    },
  ];

  const totalDist =
    data.statusDistribution.winners +
    data.statusDistribution.notWinners +
    data.statusDistribution.pending;

  const winnerPct = totalDist > 0 ? (data.statusDistribution.winners / totalDist) * 100 : 0;
  const notWinnerPct =
    totalDist > 0 ? (data.statusDistribution.notWinners / totalDist) * 100 : 0;
  const pendingPct = totalDist > 0 ? (data.statusDistribution.pending / totalDist) * 100 : 0;

  const maxBarValue = Math.max(
    1,
    ...data.lotteryBreakdown.map((l) => Math.max(l.collections, l.prizeMoney))
  );

  return (
    <div className="space-y-6">
      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-mono">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Collections vs Prize Money Bar Chart */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Collections vs. Prize Money by Draw
              </h3>
              <p className="text-xs text-slate-500">
                Financial comparison across registered lottery draws
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />
                Collections
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                Prize Money
              </span>
            </div>
          </div>

          {data.lotteryBreakdown.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              No lottery draws created yet.
            </p>
          ) : (
            <div className="space-y-4">
              {data.lotteryBreakdown.map((draw) => {
                const colWidth = Math.max(4, (draw.collections / maxBarValue) * 100);
                const prizeWidth =
                  draw.prizeMoney > 0 ? Math.max(4, (draw.prizeMoney / maxBarValue) * 100) : 0;

                return (
                  <div key={draw.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 truncate pr-2">
                        {draw.lotteryName}
                      </span>
                      <span className="font-mono text-slate-500 shrink-0">
                        {draw.ticketCount} tickets &bull; {draw.winnerCount} winners
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                            style={{ width: `${colWidth}%` }}
                          />
                        </div>
                        <span className="w-24 text-right font-mono text-[11px] font-semibold text-slate-700">
                          {formatCurrency(draw.collections)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-amber-500 transition-all duration-500"
                            style={{ width: `${prizeWidth}%` }}
                          />
                        </div>
                        <span className="w-24 text-right font-mono text-[11px] font-semibold text-amber-700">
                          {formatCurrency(draw.prizeMoney)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Ticket Result Distribution Donut Chart */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Ticket Result Breakdown</h3>
            <p className="text-xs text-slate-500">Live public status across all tickets</p>
          </div>

          <div className="my-6 flex items-center justify-center">
            <div className="relative h-44 w-44">
              <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="transparent"
                  stroke="#e2e8f0"
                  strokeWidth="3.5"
                />
                {totalDist > 0 && (
                  <>
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="transparent"
                      stroke="#10b981"
                      strokeWidth="3.5"
                      strokeDasharray={`${winnerPct} ${100 - winnerPct}`}
                      strokeDashoffset="0"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="transparent"
                      stroke="#64748b"
                      strokeWidth="3.5"
                      strokeDasharray={`${notWinnerPct} ${100 - notWinnerPct}`}
                      strokeDashoffset={-winnerPct}
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="transparent"
                      stroke="#f59e0b"
                      strokeWidth="3.5"
                      strokeDasharray={`${pendingPct} ${100 - pendingPct}`}
                      strokeDashoffset={-(winnerPct + notWinnerPct)}
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-extrabold text-slate-900 font-mono">
                  {totalDist}
                </span>
                <span className="text-[11px] font-medium text-slate-500">Total Tickets</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Winners (Published)
              </span>
              <span className="font-mono font-bold text-slate-900">
                {data.statusDistribution.winners}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
                Not Winners (Published)
              </span>
              <span className="font-mono font-bold text-slate-900">
                {data.statusDistribution.notWinners}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Result Pending
              </span>
              <span className="font-mono font-bold text-slate-900">
                {data.statusDistribution.pending}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Audit Activity */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <History className="h-4 w-4 text-indigo-600" />
          <h3 className="text-base font-bold text-slate-900">Recent Admin Activity</h3>
        </div>
        {data.recentAuditLogs.length === 0 ? (
          <p className="text-sm text-slate-400">No audit events recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.recentAuditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono font-semibold text-indigo-700">
                    {log.action}
                  </span>
                  <span className="font-medium text-slate-700">
                    {log.entityType} <span className="text-slate-400">#{log.entityId.slice(0, 8)}</span>
                  </span>
                  <span className="text-slate-400">by {log.adminEmail}</span>
                </div>
                <span className="text-slate-400 font-mono">{formatDate(log.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
