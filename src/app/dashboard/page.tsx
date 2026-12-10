"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  RefreshCw,
  SearchX,
  Share2,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  Wallet,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TicketSearchBox } from "@/components/TicketSearchBox";
import {
  TicketResultCard,
  type PublicTicketResult,
} from "@/components/TicketResultCard";
import { formatCurrency } from "@/lib/utils";
import PaymentGateway from "@/components/PaymentGateway";
import { CinematicResultStage } from "@/components/cinematic/CinematicResultStage";

type ResultFilter = "ALL" | "WINNER" | "PENDING" | "NOT_WINNER";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-2xl border border-slate-200/80 bg-white p-5"
          />
        ))}
      </div>
      <div className="h-72 rounded-3xl border border-slate-200/80 bg-white p-8" />
    </div>
  );
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();

  const [tickets, setTickets] = useState<PublicTicketResult[]>([]);
  const [duesNotice, setDuesNotice] = useState<{
    hasNotice: boolean;
    userName: string | null;
    maskedMobile: string | null;
    duesAmount: number;
    duesReason: string | null;
  } | null>(null);
  const [showPendingGateway, setShowPendingGateway] = useState(false);
  const [settledQuery, setSettledQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [searchedQuery, setSearchedQuery] = useState("");
  const [filter, setFilter] = useState<ResultFilter>("ALL");
  const [refreshTick, setRefreshTick] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);
  const [selectedSpotlightId, setSelectedSpotlightId] = useState<string | null>(null);
  const [replayCount, setReplayCount] = useState(0);

  const loading = Boolean(query) && settledQuery !== `${query}::${refreshTick}`;
  const displayTickets = query ? tickets : [];
  const displayError = query ? error : null;

  useEffect(() => {
    if (!query) return;

    let cancelled = false;

    Promise.all([
      fetch(`/api/tickets/search?q=${encodeURIComponent(query)}`, {
        cache: "no-store",
      }).then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to verify ticket.");
        }
        return data;
      }),
      fetch(`/api/dues-notice?q=${encodeURIComponent(query)}`, {
        cache: "no-store",
      })
        .then(async (res) => (res.ok ? res.json() : null))
        .catch(() => null),
    ])
      .then(([data, noticeData]) => {
        if (cancelled) return;
        setTickets(Array.isArray(data.tickets) ? data.tickets : []);
        if (noticeData) {
          setDuesNotice(noticeData);
        } else if (data.pendingPayment && data.pendingPayment.amount > 0) {
          setDuesNotice({
            hasNotice: true,
            userName: data.tickets?.[0]?.user?.name ?? null,
            maskedMobile: data.tickets?.[0]?.user?.maskedMobile ?? null,
            duesAmount: data.pendingPayment.amount,
            duesReason: data.pendingPayment.ticketNumber ?? null,
          });
        } else {
          setDuesNotice(null);
        }
        setSearchedQuery(data.query ?? query);
        setError(null);
        setFilter("ALL");
        setSelectedSpotlightId(null);
        setSettledQuery(`${query}::${refreshTick}`);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setTickets([]);
        setDuesNotice(null);
        setError(err.message || "Unable to verify ticket.");
        setSettledQuery(`${query}::${refreshTick}`);
      });

    return () => {
      cancelled = true;
    };
  }, [query, refreshTick]);

  const handleCopyShareLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  }, []);

  const handleWatchReveal = useCallback((ticketId: string) => {
    setSelectedSpotlightId(ticketId);
    setReplayCount((c) => c + 1);
    const el = document.getElementById("cinematic-result-stage");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const winnerCount = displayTickets.filter((t) => t.resultState === "WINNER").length;
  const pendingCount = displayTickets.filter((t) => t.resultState === "PENDING").length;
  const notWinnerCount = displayTickets.filter((t) => t.resultState === "NOT_WINNER").length;
  const totalSpend = displayTickets.reduce((sum, t) => sum + t.ticketPrice, 0);
  const totalWinnings = displayTickets.reduce(
    (sum, t) => sum + (t.resultState === "WINNER" ? t.winningAmount : 0),
    0
  );

  const filteredTickets =
    filter === "ALL"
      ? displayTickets
      : displayTickets.filter((t) => t.resultState === filter);

  const primaryHolder = displayTickets[0]?.user ?? null;

  return (
    <div className="flex-1">
      {/* Full-Width Official Notice Board at Top of User Dashboard (via GET /api/dues-notice) */}
      {query && !loading && !displayError && duesNotice?.hasNotice && (
        <section
          aria-label="Official Notice Board"
          className="w-full border-b-2 border-amber-400 bg-gradient-to-r from-amber-50 via-white to-orange-50 shadow-md"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/25 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-widest text-amber-950">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                  Official Notice Board
                </span>
                <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Action Required
                </span>
                {duesNotice.userName && (
                  <span className="text-xs font-semibold text-slate-600">
                    {duesNotice.userName}
                    {duesNotice.maskedMobile ? ` (${duesNotice.maskedMobile})` : ""}
                  </span>
                )}
              </div>

              <div className="pt-0.5">
                <p className="text-sm leading-6 text-slate-700">
                  Dear User, we apologize for the inconvenience. Your prize amount is
                  currently on hold due to an outstanding{" "}
                  <span className="font-semibold text-slate-900">
                    {duesNotice.duesReason || "payment"}
                  </span>{" "}
                  payment of{" "}
                  <span className="font-mono font-extrabold text-rose-600">
                    {formatCurrency(duesNotice.duesAmount)}
                  </span>
                  . Kindly clear this amount to proceed with your prize payment.
                  Thank you for your understanding.
                </p>
              </div>
            </div>

            {duesNotice.duesAmount > 0 && (
              <button
                type="button"
                onClick={() => setShowPendingGateway(true)}
                className="shrink-0 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 cursor-pointer"
              >
                Pay Now ({formatCurrency(duesNotice.duesAmount)})
              </button>
            )}
          </div>
        </section>
      )}

      {/* Executive Header Strip */}
      <section className="border-b border-slate-200/80 bg-white bg-saas-grid">
        <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 shadow-2xs transition hover:border-slate-300 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Ticket Search</span>
                </Link>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live Official Verification
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                Lottery Result Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Real-time draw status, official winning announcements, and verified ticket records.
              </p>
            </div>

            <div className="w-full lg:max-w-lg space-y-2.5">
              <TicketSearchBox initialQuery={query} compact hideHint />
              {query && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Active lookup:{" "}
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono font-bold text-slate-800">
                      {searchedQuery || query}
                    </span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRefreshTick((t) => t + 1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
                      <span>Refresh</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {linkCopied ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          <span>Link Copied</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="h-3 w-3" />
                          <span>Share</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-7">
        {/* Empty Query State */}
        {!query && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-12 text-center shadow-xs">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
              <Ticket className="h-8 w-8" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-slate-900">
              Verify a Lottery Ticket
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 leading-relaxed">
              Enter your Ticket Number or registered Mobile Number in the search bar above to inspect
              verified draw details and official result announcements.
            </p>
          </div>
        )}

        {/* Loading State */}
        {query && loading && <DashboardSkeleton />}

        {/* Error State */}
        {query && !loading && displayError && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center">
            <AlertTriangle className="mx-auto h-10 w-10 text-rose-500" />
            <h2 className="mt-3 text-lg font-bold text-rose-900">Verification Error</h2>
            <p className="mt-1 text-sm text-rose-700">{displayError}</p>
          </div>
        )}

        {/* No Ticket Found State */}
        {query && !loading && !displayError && displayTickets.length === 0 && (
          <div className="rounded-3xl border border-slate-200/90 bg-white p-12 text-center shadow-xs">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 ring-1 ring-slate-200">
              <SearchX className="h-8 w-8" />
            </div>
            <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
              No Ticket Found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 leading-relaxed">
              We could not find any verified ticket matching{" "}
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono font-bold text-slate-900">
                {searchedQuery || query}
              </span>{" "}
              in our official draw registry. Please check the number carefully or confirm a ticket
              has been issued for this account.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Ticket Search
              </Link>
            </div>
          </div>
        )}

        {/* Matched Results: Cinematic Stage + Portfolio Bento + Filter Bar + Cards */}
        {query && !loading && !displayError && displayTickets.length > 0 && (
          <>
            <CinematicResultStage
              tickets={displayTickets}
              selectedTicketId={selectedSpotlightId}
              onSelectTicket={(id) => setSelectedSpotlightId(id)}
              externalReplayCount={replayCount}
            />

            {/* Bento Portfolio Summary */}
            <div className="animate-fade-up grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Holder Identity Tile */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 font-bold text-white shadow-sm shadow-indigo-500/25">
                  {primaryHolder ? getInitials(primaryHolder.name) : "LV"}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Ticket Holder
                  </p>
                  <p className="truncate text-base font-bold text-slate-900">
                    {primaryHolder?.name}
                  </p>
                  <p className="font-mono text-xs text-slate-500">
                    {primaryHolder?.maskedMobile}
                  </p>
                </div>
              </div>

              {/* Matched Tickets Tile */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Verified Tickets
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-slate-950">
                    {displayTickets.length}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {winnerCount > 0 ? `${winnerCount} won` : "0 won"} &bull; {pendingCount} pending
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Ticket className="h-5 w-5" />
                </div>
              </div>

              {/* Total Ticket Value Tile */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Ticket Portfolio Value
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-slate-950">
                    {formatCurrency(totalSpend)}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">Total purchase value</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                  <Wallet className="h-5 w-5" />
                </div>
              </div>

              {/* Verified Winnings Tile */}
              <div
                className={`rounded-2xl border p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3 ${totalWinnings > 0
                  ? "border-emerald-300/80 bg-gradient-to-br from-emerald-950 to-slate-900 text-white"
                  : "border-slate-200/90 bg-white text-slate-900"
                  }`}
              >
                <div>
                  <p
                    className={`text-[11px] font-bold uppercase tracking-wider ${totalWinnings > 0 ? "text-emerald-300" : "text-slate-400"
                      }`}
                  >
                    Verified Winnings
                  </p>
                  <p
                    className={`mt-1 font-mono text-2xl font-extrabold tabular-nums ${totalWinnings > 0 ? "text-amber-300" : "text-slate-950"
                      }`}
                  >
                    {formatCurrency(totalWinnings)}
                  </p>
                  <p
                    className={`mt-0.5 text-xs ${totalWinnings > 0 ? "text-emerald-200/80" : "text-slate-500"
                      }`}
                  >
                    {totalWinnings > 0 ? "Admin-approved payout" : "No winning payout yet"}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${totalWinnings > 0
                    ? "bg-amber-400/20 text-amber-300"
                    : "bg-slate-100 text-slate-400"
                    }`}
                >
                  <Trophy className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Filter & Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-2xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "ALL", label: "All Tickets", count: displayTickets.length },
                    { id: "WINNER", label: "Winners", count: winnerCount },
                    { id: "PENDING", label: "Pending", count: pendingCount },
                    { id: "NOT_WINNER", label: "Not Winners", count: notWinnerCount },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${active
                        ? "bg-slate-900 text-white shadow-2xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-600"
                          }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>
                  {winnerCount > 0 ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <Sparkles className="h-3.5 w-3.5" />
                      {winnerCount} winning ticket{winnerCount === 1 ? "" : "s"} verified
                    </span>
                  ) : pendingCount > 0 ? (
                    <span className="inline-flex items-center gap-1 text-indigo-700 font-semibold">
                      <Clock className="h-3.5 w-3.5" />
                      Awaiting draw publication
                    </span>
                  ) : (
                    "All results verified"
                  )}
                </span>
              </div>
            </div>

            {/* Ticket Cards */}
            {filteredTickets.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                No tickets under the selected filter.{" "}
                <button
                  type="button"
                  onClick={() => setFilter("ALL")}
                  className="font-semibold text-indigo-600 hover:underline cursor-pointer"
                >
                  Show all {displayTickets.length} tickets
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredTickets.map((ticket) => (
                  <TicketResultCard
                    key={ticket.id}
                    ticket={ticket}
                    onWatchReveal={handleWatchReveal}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <PaymentGateway
        amount={duesNotice?.duesAmount || 0}
        processName={duesNotice?.duesReason || "Pending Dues Payment"}
        customerName={duesNotice?.userName || ""}
        isOpen={showPendingGateway}
        onClose={() => setShowPendingGateway(false)}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar activePath="/dashboard" />
      <main className="flex-1 flex flex-col">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
              <DashboardSkeleton />
            </div>
          }
        >
          <DashboardContent />
        </Suspense>
      </main>
    </div>
  );
}
