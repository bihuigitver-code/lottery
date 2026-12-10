"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  Users,
  X,
  AlertCircle,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/auth";
import { OverviewSection, type OverviewData } from "@/components/admin/OverviewSection";
import { UsersSection } from "@/components/admin/UsersSection";
import { TicketsSection } from "@/components/admin/TicketsSection";
import { WinnersSection } from "@/components/admin/WinnersSection";
import { LotteriesSection } from "@/components/admin/LotteriesSection";
import { AuditLogsSection } from "@/components/admin/AuditLogsSection";
import type {
  AdminAuditLogItem,
  AdminLotteryItem,
  AdminTicketItem,
  AdminUserItem,
} from "@/components/admin/types";

type TabId = "overview" | "winners" | "tickets" | "users" | "lotteries" | "audit";

async function fetchWithRetry(url: string, init?: RequestInit, retries = 1): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, init);
      if (res.status < 500 || attempt === retries) {
        return res;
      }
    } catch (err) {
      lastError = err;
      if (attempt === retries) throw lastError;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw lastError;
}

async function fetchAdminBundle(params: {
  userSearch: string;
  ticketSearch: string;
  ticketLotteryFilter: string;
  ticketStatusFilter: string;
}) {
  const [ovRes, uRes, lRes, tRes, aRes] = await Promise.all([
    fetchWithRetry("/api/admin/overview", { cache: "no-store" }),
    fetchWithRetry(`/api/admin/users?filter=all&search=${encodeURIComponent(params.userSearch)}`, {
      cache: "no-store",
    }),
    fetchWithRetry("/api/admin/lotteries", { cache: "no-store" }),
    fetchWithRetry(
      `/api/admin/tickets?search=${encodeURIComponent(
        params.ticketSearch
      )}&lotteryId=${encodeURIComponent(
        params.ticketLotteryFilter
      )}&status=${encodeURIComponent(params.ticketStatusFilter)}`,
      { cache: "no-store" }
    ),
    fetchWithRetry("/api/admin/audit-logs", { cache: "no-store" }),
  ]);

  if (ovRes.status === 401) {
    return { unauthorized: true as const };
  }

  const [ovData, uData, lData, tData, aData] = await Promise.all([
    ovRes.json(),
    uRes.json(),
    lRes.json(),
    tRes.json(),
    aRes.json(),
  ]);

  return {
    unauthorized: false as const,
    overview: ovRes.ok ? (ovData as OverviewData) : null,
    users: uRes.ok ? ((uData.users ?? []) as AdminUserItem[]) : null,
    userCounts: uRes.ok
      ? ((uData.counts ?? { active: 0, deleted: 0 }) as {
          active: number;
          deleted: number;
        })
      : null,
    lotteries: lRes.ok ? ((lData.lotteries ?? []) as AdminLotteryItem[]) : null,
    tickets: tRes.ok ? ((tData.tickets ?? []) as AdminTicketItem[]) : null,
    auditLogs: aRes.ok ? ((aData.logs ?? []) as AdminAuditLogItem[]) : null,
  };
}

export function AdminDashboardClient({ admin }: { admin: AdminSessionPayload }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [userCounts, setUserCounts] = useState({ active: 0, deleted: 0 });
  const [lotteries, setLotteries] = useState<AdminLotteryItem[]>([]);
  const [tickets, setTickets] = useState<AdminTicketItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [userSearch, setUserSearch] = useState("");
  const [ticketSearch, setTicketSearch] = useState("");
  const [ticketLotteryFilter, setTicketLotteryFilter] = useState("");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("");
  const [preselectedWinnerTicketId, setPreselectedWinnerTicketId] = useState<string | null>(
    null
  );

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const notify = useCallback((message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  }, []);

  const applyBundle = useCallback(
    (bundle: Awaited<ReturnType<typeof fetchAdminBundle>>) => {
      if (bundle.unauthorized) {
        router.push("/admin/login");
        return;
      }
      if (bundle.overview) setOverview(bundle.overview);
      if (bundle.users) setUsers(bundle.users);
      if (bundle.userCounts) setUserCounts(bundle.userCounts);
      if (bundle.lotteries) setLotteries(bundle.lotteries);
      if (bundle.tickets) setTickets(bundle.tickets);
      if (bundle.auditLogs) setAuditLogs(bundle.auditLogs);
    },
    [router]
  );

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const bundle = await fetchAdminBundle({
        userSearch,
        ticketSearch,
        ticketLotteryFilter,
        ticketStatusFilter,
      });
      applyBundle(bundle);
    } catch {
      notify("Unable to load dashboard data right now. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }, [applyBundle, notify, ticketLotteryFilter, ticketSearch, ticketStatusFilter, userSearch]);

  useEffect(() => {
    let cancelled = false;
    fetchAdminBundle({
      userSearch,
      ticketSearch,
      ticketLotteryFilter,
      ticketStatusFilter,
    })
      .then((bundle) => {
        if (!cancelled) applyBundle(bundle);
      })
      .catch(() => {
        if (!cancelled) {
          notify("Unable to load dashboard data right now. Please try again.", "error");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [applyBundle, notify, ticketLotteryFilter, ticketSearch, ticketStatusFilter, userSearch]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const navItems: Array<{ id: TabId; label: string; icon: typeof LayoutDashboard }> = [
    { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
    { id: "winners", label: "Winner Management", icon: Trophy },
    { id: "tickets", label: "Ticket Management", icon: Ticket },
    { id: "users", label: "User Management", icon: Users },
    { id: "lotteries", label: "Lottery Draws", icon: Sparkles },
    { id: "audit", label: "Audit Logs", icon: History },
  ];

  const activeHeading = navItems.find((n) => n.id === activeTab)?.label ?? "Admin Dashboard";

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-950 text-slate-200 border-r border-slate-800">
        <div className="flex h-16 items-center gap-3 px-6 border-b border-slate-800/80">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-none">LottoVerify</p>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 mt-1">
              Admin Console
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800/80 p-4 space-y-3">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white transition"
          >
            <span>Public Portal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <div className="flex items-center justify-between px-1">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{admin.email}</p>
              <p className="text-[10px] uppercase tracking-wider text-amber-400">{admin.role}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-rose-400 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-slate-950 text-slate-200 p-4">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <span className="text-base font-bold text-white">LottoVerify Admin</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 py-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-indigo-600 text-white"
                        : "text-slate-400 hover:bg-slate-900 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-slate-800 px-3.5 py-2.5 text-sm font-medium text-rose-400"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-68 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
              {activeHeading}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchAllData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === "overview" && (
            <OverviewSection data={overview} loading={loading} />
          )}

          {activeTab === "winners" && (
            <WinnersSection
              key={preselectedWinnerTicketId ?? "winners-tab"}
              tickets={tickets}
              auditLogs={auditLogs}
              preselectedTicketId={preselectedWinnerTicketId}
              onRefresh={fetchAllData}
              onNotify={notify}
            />
          )}

          {activeTab === "tickets" && (
            <TicketsSection
              tickets={tickets}
              users={users.filter((u) => !u.deletedAt)}
              lotteries={lotteries}
              loading={loading}
              search={ticketSearch}
              lotteryFilter={ticketLotteryFilter}
              statusFilter={ticketStatusFilter}
              onSearchChange={setTicketSearch}
              onLotteryFilterChange={setTicketLotteryFilter}
              onStatusFilterChange={setTicketStatusFilter}
              onRefresh={fetchAllData}
              onSelectForWinner={(ticket) => {
                setPreselectedWinnerTicketId(ticket.id);
                setActiveTab("winners");
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "users" && (
            <UsersSection
              users={users}
              counts={userCounts}
              loading={loading}
              search={userSearch}
              onSearchChange={setUserSearch}
              onRefresh={fetchAllData}
              onNotify={notify}
            />
          )}

          {activeTab === "lotteries" && (
            <LotteriesSection
              lotteries={lotteries}
              loading={loading}
              onRefresh={fetchAllData}
              onNotify={notify}
            />
          )}

          {activeTab === "audit" && (
            <AuditLogsSection logs={auditLogs} loading={loading} />
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold shadow-xl border ${
            toast.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
