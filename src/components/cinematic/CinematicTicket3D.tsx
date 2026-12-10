"use client";

import { motion } from "framer-motion";
import { Sparkles, Ticket as TicketIcon } from "lucide-react";
import type { PublicTicketResult } from "@/components/TicketResultCard";
import { formatCurrency } from "@/lib/utils";

interface CinematicTicket3DProps {
  ticket: PublicTicketResult;
  mode: "winner_mystery" | "winner_shake" | "winner_flipped" | "pending" | "not_winner";
  reducedMotion?: boolean;
}

export function CinematicTicket3D({
  ticket,
  mode,
  reducedMotion = false,
}: CinematicTicket3DProps) {
  const isFlipped = mode === "winner_flipped";
  const isShaking = mode === "winner_shake";
  const isWinnerFlow =
    mode === "winner_mystery" || mode === "winner_shake" || mode === "winner_flipped";
  const isPending = mode === "pending";
  const isNotWinner = mode === "not_winner";
  const cardWinningAmount = ticket.adminWinningAmount ?? ticket.winningAmount ?? 0;
  const showFrontWinningAmount =
    cardWinningAmount > 0 && mode !== "winner_mystery" && mode !== "winner_shake";

  const shakeAnimate = isShaking && !reducedMotion
    ? {
        x: [0, -5, 6, -7, 7, -4, 4, 0],
        y: [0, -2, 2, -3, 2, -1, 0],
        rotateZ: [0, -2.5, 2.5, -3.2, 3.2, -1.8, 1.8, 0],
        scale: [1, 1.03, 1.04, 1.06, 1.05],
      }
    : isPending && !reducedMotion
      ? {
          y: [0, -8, 0, -6, 0],
          scale: [1, 1.028, 1, 1.042, 1],
        }
      : isNotWinner && !reducedMotion
        ? {
            y: [0, -7, 0],
            rotateZ: [-0.8, 0.8, -0.8],
          }
        : { y: 0, x: 0, rotateZ: 0, scale: 1 };

  const shakeTransition = isShaking
    ? { duration: 0.75, repeat: Infinity, ease: "easeInOut" as const }
    : isPending
      ? { duration: 2.8, repeat: Infinity, ease: "easeInOut" as const }
      : isNotWinner
        ? { duration: 4.8, repeat: Infinity, ease: "easeInOut" as const }
        : { duration: 0.5 };

  return (
    <div className="relative mx-auto w-full max-w-[320px] sm:max-w-[360px]" style={{ perspective: 1200 }}>
      {/* Radial light aura behind ticket */}
      <motion.div
        aria-hidden="true"
        animate={
          reducedMotion
            ? { opacity: 0.55 }
            : isWinnerFlow
              ? {
                  scale: isFlipped ? [1.05, 1.25, 1.1] : isShaking ? [1, 1.2, 1.05] : [0.95, 1.08, 0.95],
                  opacity: isFlipped ? 0.95 : isShaking ? 0.85 : 0.45,
                }
              : isPending
                ? { scale: [0.95, 1.12, 0.95], opacity: [0.35, 0.65, 0.35] }
                : { scale: [0.96, 1.04, 0.96], opacity: [0.22, 0.38, 0.22] }
        }
        transition={{ duration: isShaking ? 0.8 : 3.2, repeat: Infinity, ease: "easeInOut" }}
        className={`pointer-events-none absolute -inset-6 rounded-[36px] blur-2xl ${
          isWinnerFlow
            ? "bg-radial from-amber-300/65 via-amber-500/30 to-transparent"
            : isPending
              ? "bg-radial from-indigo-400/50 via-amber-400/20 to-transparent"
              : "bg-radial from-indigo-400/35 via-purple-500/20 to-transparent"
        }`}
      />

      {/* Rotating golden sunbeams for winner */}
      {isWinnerFlow && !reducedMotion && (mode === "winner_shake" || mode === "winner_flipped") && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: isFlipped ? 0.6 : 0.45, scale: 1.15, rotate: 360 }}
          transition={{
            rotate: { duration: 18, repeat: Infinity, ease: "linear" },
            opacity: { duration: 0.8 },
            scale: { duration: 0.8 },
          }}
          className="pointer-events-none absolute -inset-12 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg 20deg, rgba(251,191,36,0.28) 25deg 35deg, transparent 40deg 80deg, rgba(253,224,71,0.25) 85deg 95deg, transparent 100deg 140deg, rgba(251,191,36,0.28) 145deg 155deg, transparent 160deg 200deg, rgba(253,224,71,0.25) 205deg 215deg, transparent 220deg 260deg, rgba(251,191,36,0.28) 265deg 275deg, transparent 280deg 320deg, rgba(253,224,71,0.25) 325deg 335deg, transparent 340deg 360deg)",
          }}
        />
      )}

      <motion.div
        animate={shakeAnimate}
        transition={shakeTransition}
        className="relative"
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 120, damping: 14, mass: 0.9 }
          }
          style={{ transformStyle: "preserve-3d" }}
          className="relative h-44 sm:h-48 w-full"
        >
          {/* FRONT FACE: Mysterious / Suspense / Calm Ticket */}
          <div
            style={{ backfaceVisibility: "hidden" }}
            className={`absolute inset-0 overflow-hidden rounded-3xl border p-5 shadow-2xl ${
              isWinnerFlow
                ? "border-amber-300/60 bg-gradient-to-br from-[#13172e] via-[#1b1438] to-[#241608]"
                : isPending
                  ? "border-indigo-300/40 bg-gradient-to-br from-[#0e1538] via-[#1a1444] to-[#131b3a]"
                  : "border-indigo-300/30 bg-gradient-to-br from-[#0e1633] via-[#19163c] to-[#12182d]"
            }`}
          >
            {/* Ticket perforation notches */}
            <div className="pointer-events-none absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-950/90" />
            <div className="pointer-events-none absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-950/90" />

            {/* Suspense / Soft Light Scanner Sweep */}
            {!reducedMotion && (
              <motion.div
                aria-hidden="true"
                animate={{ x: ["-130%", "230%"] }}
                transition={{
                  duration: isPending ? 2.4 : 4.2,
                  repeat: Infinity,
                  repeatDelay: isPending ? 0.6 : 1.5,
                  ease: "easeInOut",
                }}
                className={`pointer-events-none absolute inset-y-0 w-1/2 skew-x-[-20deg] ${
                  isPending
                    ? "bg-gradient-to-r from-transparent via-amber-200/30 to-transparent"
                    : "bg-gradient-to-r from-transparent via-white/15 to-transparent"
                }`}
              />
            )}

            <div className="relative z-10 flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-amber-200">
                  <TicketIcon className="h-3 w-3" />
                  Official Entry
                </span>
                <span className="font-mono text-[11px] font-semibold text-slate-300/80">
                  {ticket.lottery.lotteryName}
                </span>
              </div>

              <div className="my-auto text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-indigo-200/70">
                  {isPending
                    ? "Verification In Progress"
                    : isNotWinner
                      ? "Draw Ticket"
                      : "Mystery Draw Ticket"}
                </p>
                <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-extrabold tracking-wider text-white drop-shadow">
                  {ticket.ticketNumber}
                </p>
                {showFrontWinningAmount && (
                  <p className="mt-1.5 text-xs font-bold text-amber-200">
                    Winning Prize Amount ($):{" "}
                    <span className="font-mono text-sm font-black text-amber-300">
                      {formatCurrency(cardWinningAmount)}
                    </span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-dashed border-white/15 pt-2.5 text-[11px] text-slate-300">
                <span>
                  Draw No:{" "}
                  <strong className="font-mono text-amber-200">
                    {ticket.assignedLotteryNumber || "Assigned"}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1 text-amber-300/90 font-semibold">
                  <Sparkles className="h-3 w-3" />
                  {isPending ? "Awaiting Draw" : isNotWinner ? "Verified" : "Unlocking..."}
                </span>
              </div>
            </div>
          </div>

          {/* BACK FACE (Revealed on Flip for Winner) */}
          <div
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            className="absolute inset-0 overflow-hidden rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-[#2a1c04] via-[#12261e] to-[#2b1a04] p-5 shadow-[0_0_50px_rgba(251,191,36,0.45)]"
          >
            <div className="pointer-events-none absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-950" />
            <div className="pointer-events-none absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-950" />

            <div className="relative z-10 flex h-full flex-col justify-between text-white">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-amber-300 ring-1 ring-amber-300/50">
                  <Sparkles className="h-3 w-3" />
                  Verified Winner
                </span>
                <span className="font-mono text-xs font-bold text-emerald-300">
                  {ticket.assignedLotteryNumber || ticket.ticketNumber}
                </span>
              </div>

              <div className="my-auto text-center">
                <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-200/90">
                  Jackpot Ticket Unlocked
                </p>
                <p className="mt-1 font-mono text-2xl sm:text-3xl font-black tracking-wider bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">
                  {ticket.ticketNumber}
                </p>
                {cardWinningAmount > 0 && (
                  <p className="mt-1.5 text-xs font-bold text-amber-200">
                    Winning Prize Amount ($):{" "}
                    <span className="font-mono text-sm font-black text-amber-300">
                      {formatCurrency(cardWinningAmount)}
                    </span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-dashed border-amber-300/30 pt-2.5 text-[11px] text-amber-100/90">
                <span>{ticket.user.name}</span>
                <span className="font-semibold text-emerald-300">{ticket.lottery.lotteryName}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
