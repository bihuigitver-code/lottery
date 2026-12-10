"use client";

import { useState } from "react";
import {
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Hash,
  Info,
  Phone,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket as TicketIcon,
  Trophy,
  User as UserIcon,
} from "lucide-react";
import { formatCurrency, formatDate, type PublicResultState } from "@/lib/utils";
import PaymentGateway from "@/components/PaymentGateway";

export interface PublicTicketResult {
  id: string;
  ticketNumber: string;
  ticketPrice: number;
  assignedLotteryNumber: string | null;
  resultState: PublicResultState;
  winningAmount: number;
  adminWinningAmount?: number;
  purchasedAt: string;
  user: {
    name: string;
    maskedMobile: string;
  };
  lottery: {
    id: string;
    lotteryName: string;
    drawDate: string;
    status: "ACTIVE" | "COMPLETED";
    resultPublished: boolean;
  };
}

export function TicketResultCard({
  ticket,
  onWatchReveal,
}: {
  ticket: PublicTicketResult;
  onWatchReveal?: (ticketId: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const isWinner = ticket.resultState === "WINNER";
  const isNotWinner = ticket.resultState === "NOT_WINNER";
  const isPending = ticket.resultState === "PENDING";

  const handleCopyTicket = async () => {
    try {
      await navigator.clipboard.writeText(ticket.ticketNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked in insecure contexts
    }
  };

  return (
    <article
      className={`animate-fade-up group relative overflow-hidden rounded-3xl border transition-all duration-300 ${
        isWinner
          ? "border-amber-400/50 bg-gradient-to-br from-[#061813] via-[#0b1324] to-[#1d1407] text-white shadow-[0_24px_60px_-15px_rgba(16,185,129,0.28)] ring-1 ring-amber-400/20"
          : isNotWinner
            ? "border-slate-200/90 bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_12px_32px_-12px_rgba(15,23,42,0.08)] hover:border-slate-300"
            : "border-indigo-200/70 bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_12px_32px_-12px_rgba(79,70,229,0.12)] hover:border-indigo-300/80"
      }`}
    >
      {/* Subtle Spotlight Glow for Winner */}
      {isWinner && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl"
        />
      )}

      {/* Top Accent Bar for Pending / Not Winner */}
      {!isWinner && (
        <div
          className={`h-1.5 w-full ${
            isPending
              ? "bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400"
              : "bg-slate-200"
          }`}
        />
      )}

      {/* Header Strip */}
      {isWinner ? (
        <div className="winner-shimmer relative overflow-hidden border-b border-white/10 bg-gradient-to-r from-emerald-500/15 via-amber-500/15 to-emerald-500/10 px-6 py-6 sm:px-8">
          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start sm:items-center gap-4">
              <div className="animate-float-slow flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/30 ring-4 ring-amber-400/20">
                <Trophy className="h-7 w-7" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30">
                  <Sparkles className="h-3.5 w-3.5" />
                  Official Verified Winner
                </div>
                <h2 className="mt-2 text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  Congratulations! You Are a Winner!
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  Draw:{" "}
                  <span className="font-semibold text-white">{ticket.lottery.lotteryName}</span>
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-400/25 bg-white/[0.06] px-5 py-3.5 backdrop-blur-md sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-200/90">
                Winning Prize Payout
              </p>
              <p className="mt-0.5 font-mono text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-amber-300">
                {formatCurrency(ticket.winningAmount)}
              </p>
            </div>
          </div>
        </div>
      ) : isNotWinner ? (
        <div className="border-b border-indigo-100/80 bg-gradient-to-r from-indigo-50/70 via-violet-50/50 to-amber-50/40 px-6 py-5 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-900 to-violet-800 text-amber-200 ring-1 ring-indigo-300/60 shadow-sm">
                <Star className="h-6 w-6" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100/90 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-indigo-800">
                  Draw Finalized &bull; Keep Shining
                </div>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                  Better Luck Next Time &mdash; Every New Day Brings Possibility
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  This draw wasn&apos;t your turn, but your next opportunity is always ahead.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-full border border-indigo-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-2xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-indigo-500" />
              Result Verified
            </span>
          </div>
        </div>
      ) : (
        <div className="border-b border-indigo-100/80 bg-gradient-to-r from-indigo-50/80 via-white to-amber-50/60 px-6 py-5 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100/90 text-indigo-600 ring-1 ring-indigo-200 animate-pulse">
                <Clock className="h-6 w-6 animate-spin" style={{ animationDuration: "8s" }} />
              </div>
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-100/90 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-800 ring-1 ring-amber-200">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-500 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-600" />
                  </span>
                  Awaiting Announcement
                </div>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                  Result Pending
                </h2>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 self-start sm:self-center rounded-xl border border-indigo-100 bg-white px-3.5 py-2 text-xs font-medium text-indigo-700 shadow-2xs">
              <Info className="h-4 w-4 shrink-0 text-indigo-500" />
              <span>Lottery result has not yet been announced</span>
            </div>
          </div>
        </div>
      )}

      {/* Bento Ticket & Draw Details Body */}
      <div className="p-6 sm:p-8 space-y-6">
        {/* Highlighted Ticket Stub Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 ${
            isWinner
              ? "border-white/10 bg-white/[0.04]"
              : "border-slate-200/80 bg-slate-50/80"
          }`}
        >
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div>
              <span
                className={`block text-[10px] font-bold uppercase tracking-wider ${
                  isWinner ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Ticket Number
              </span>
              <div className="mt-0.5 flex items-center gap-2">
                <span
                  className={`font-mono text-base sm:text-lg font-extrabold tracking-tight ${
                    isWinner ? "text-amber-300" : "text-indigo-700"
                  }`}
                >
                  {ticket.ticketNumber}
                </span>
                <button
                  type="button"
                  onClick={handleCopyTicket}
                  title="Copy Ticket Number"
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    isWinner
                      ? "bg-white/10 text-slate-200 hover:bg-white/20"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div
              className={`hidden sm:block h-8 w-px ${
                isWinner ? "bg-white/10" : "bg-slate-200"
              }`}
            />

            <div>
              <span
                className={`block text-[10px] font-bold uppercase tracking-wider ${
                  isWinner ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Assigned Lottery Number
              </span>
              <span
                className={`mt-0.5 block font-mono text-base sm:text-lg font-bold ${
                  isWinner ? "text-white" : "text-slate-900"
                }`}
              >
                {ticket.assignedLotteryNumber || "Pending Assignment"}
              </span>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              isWinner
                ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30"
                : isNotWinner
                  ? "bg-slate-200/80 text-slate-700"
                  : "bg-amber-100 text-amber-800"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            {isWinner ? "Winner" : isNotWinner ? "Not a Winner" : "Pending"}
          </span>
        </div>

        {/* Two-Column Metadata Bento */}
        <div className="grid gap-5 md:grid-cols-2">
          {/* User Information */}
          <div
            className={`rounded-2xl border p-5 ${
              isWinner
                ? "border-white/10 bg-white/[0.03]"
                : "border-slate-200/80 bg-white"
            }`}
          >
            <h3
              className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider mb-4 ${
                isWinner ? "text-emerald-300" : "text-slate-500"
              }`}
            >
              <UserIcon className="h-3.5 w-3.5" />
              Holder Information
            </h3>

            <dl className="space-y-3.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className={isWinner ? "text-slate-400" : "text-slate-500"}>
                  Customer Name
                </dt>
                <dd className="font-semibold text-right">{ticket.user.name}</dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt
                  className={`flex items-center gap-1.5 ${
                    isWinner ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  <Phone className="h-3.5 w-3.5 opacity-75" />
                  Mobile Number
                </dt>
                <dd className="font-mono font-semibold tabular-nums text-right">
                  {ticket.user.maskedMobile}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt
                  className={`flex items-center gap-1.5 ${
                    isWinner ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  <TicketIcon className="h-3.5 w-3.5 opacity-75" />
                  Ticket Purchase Price
                </dt>
                <dd className="font-mono font-semibold tabular-nums text-right">
                  {formatCurrency(ticket.ticketPrice)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className={isWinner ? "text-slate-400" : "text-slate-500"}>
                  Ticket Status
                </dt>
                <dd className="font-semibold text-right">
                  {isWinner ? "Winning Ticket" : isNotWinner ? "Draw Completed" : "Pending Draw"}
                </dd>
              </div>
            </dl>
          </div>

          {/* Lottery Draw Details */}
          <div
            className={`rounded-2xl border p-5 ${
              isWinner
                ? "border-white/10 bg-white/[0.03]"
                : "border-slate-200/80 bg-white"
            }`}
          >
            <h3
              className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider mb-4 ${
                isWinner ? "text-amber-300" : "text-slate-500"
              }`}
            >
              <Hash className="h-3.5 w-3.5" />
              Draw &amp; Result Details
            </h3>

            <dl className="space-y-3.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className={isWinner ? "text-slate-400" : "text-slate-500"}>
                  Lottery / Draw Name
                </dt>
                <dd className="font-semibold text-right">{ticket.lottery.lotteryName}</dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className={isWinner ? "text-slate-400" : "text-slate-500"}>
                  Lottery Result Status
                </dt>
                <dd className="font-semibold text-right">
                  {ticket.lottery.resultPublished ? "Published" : "Pending Publication"}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">

                <dd
                  className={`font-mono font-bold tabular-nums text-right ${
                    isWinner ? "text-amber-300 text-base" : "text-slate-400"
                  }`}
                >
                  {isWinner ? formatCurrency(ticket.winningAmount) : "—"}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Pending Explanation Note */}


        {/* Verification Footer */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-[11px] ${
            isWinner
              ? "border-white/10 text-slate-400"
              : "border-slate-100 text-slate-400"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <ShieldCheck
              className={`h-3.5 w-3.5 ${isWinner ? "text-emerald-400" : "text-emerald-600"}`}
            />
            Official verified draw record &bull; LottoVerify Registry
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {onWatchReveal && (
              <button
                type="button"
                onClick={() => onWatchReveal(ticket.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95 cursor-pointer ${
                  isWinner
                    ? "bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/40 hover:bg-amber-400/30"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Play className="h-3 w-3" />
                <span>Replay Reveal</span>
              </button>
            )}
            <span className="font-mono">Issued {formatDate(ticket.purchasedAt)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
