"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, RotateCcw, Sparkles } from "lucide-react";
import type { PublicTicketResult } from "@/components/TicketResultCard";
import { formatDate } from "@/lib/utils";
import { CelebrationCanvas } from "@/components/cinematic/CelebrationCanvas";
import { CinematicTicket3D } from "@/components/cinematic/CinematicTicket3D";
import { CharacterStage } from "@/components/cinematic/CharacterStage";

interface PendingExperienceProps {
  ticket: PublicTicketResult;
  shouldPlayIntro: boolean;
  replayNonce: number;
  reducedMotion: boolean;
  onReplay: () => void;
  onIntroComplete: () => void;
}

export function PendingExperience({
  ticket,
  shouldPlayIntro,
  replayNonce,
  reducedMotion,
  onReplay,
  onIntroComplete,
}: PendingExperienceProps) {
  const [step, setStep] = useState<number>(() =>
    shouldPlayIntro && !reducedMotion ? 0 : 2
  );

  useEffect(() => {
    if (!shouldPlayIntro || reducedMotion) {
      return;
    }

    const t1 = setTimeout(() => setStep(1), 650);
    const t2 = setTimeout(() => {
      setStep(2);
      onIntroComplete();
    }, 1550);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [shouldPlayIntro, replayNonce, reducedMotion, onIntroComplete]);

  const hasDrawDate = Boolean(ticket.lottery.drawDate);

  return (
    <section
      aria-label="Result Pending Suspense Experience"
      className="relative overflow-hidden rounded-[2rem] border border-indigo-400/30 bg-gradient-to-br from-[#06091a] via-[#150f36] to-[#0a132e] px-5 py-8 sm:px-10 sm:py-10 text-white shadow-[0_24px_70px_-15px_rgba(79,70,229,0.42)]"
    >
      {/* Animated atmospheric nebula gradients */}
      <motion.div
        aria-hidden="true"
        animate={
          reducedMotion
            ? undefined
            : {
                scale: [1, 1.08, 1],
                opacity: [0.35, 0.55, 0.35],
              }
        }
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-600/30 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={
          reducedMotion
            ? undefined
            : {
                scale: [1.06, 0.96, 1.06],
                opacity: [0.25, 0.45, 0.25],
              }
        }
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-amber-500/20 blur-3xl"
      />

      {/* Rotating golden particles & floating question marks */}
      <CelebrationCanvas
        mode="PENDING"
        active={true}
        reducedMotion={reducedMotion}
        className="z-10"
      />

      {/* Top Strip */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 mb-7">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-300/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-indigo-200 backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            {!reducedMotion && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
            )}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-300" />
          </span>
          Official Draw In Progress
        </span>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-100 hover:bg-white/15 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Replay Sequence</span>
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="relative z-20 grid items-center gap-8 lg:grid-cols-12">
        {/* Centerpiece: Floating Mystery Ticket + Staggered Suspense Messaging */}
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          <div className="space-y-2.5">
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, filter: "blur(8px)", y: 10 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{ duration: 0.65 }}
              className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.26em] text-amber-300"
            >
              SOMETHING EXCITING IS COMING...
            </motion.p>

            <motion.h2
              initial={reducedMotion ? false : { opacity: 0, filter: "blur(10px)", y: 14 }}
              animate={
                step >= 1 || reducedMotion
                  ? { opacity: 1, filter: "blur(0px)", y: 0 }
                  : { opacity: 0, y: 14 }
              }
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-indigo-100 to-amber-200 bg-clip-text text-transparent"
            >
              YOUR LUCKY MOMENT IS WAITING!
            </motion.h2>
          </div>

          {/* Floating Mysterious Ticket with Scanner & Heartbeat */}
          <div className="py-2">
            <CinematicTicket3D
              ticket={ticket}
              mode="pending"
              reducedMotion={reducedMotion}
            />
          </div>

          {/* Circular Animated "RESULT PENDING" Ring + Actual DB Draw Date */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={
              step >= 2 || reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }
            }
            transition={{ duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-indigo-300/25 bg-white/[0.05] p-4 sm:p-5 backdrop-blur-md"
          >
            {/* Animated Circular Orbital Progress Ring (Not a generic spinner) */}
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
              <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="33"
                  fill="none"
                  stroke="rgba(165, 180, 252, 0.18)"
                  strokeWidth="5"
                />
                <motion.circle
                  cx="40"
                  cy="40"
                  r="33"
                  fill="none"
                  stroke="url(#pendingRingGrad)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray="207.35"
                  animate={
                    reducedMotion
                      ? { strokeDashoffset: 55 }
                      : { strokeDashoffset: [175, 45, 175] }
                  }
                  transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                />
                <defs>
                  <linearGradient id="pendingRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#818CF8" />
                    <stop offset="100%" stopColor="#FBBF24" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span className="mt-0.5 text-[8px] font-extrabold uppercase tracking-wider text-indigo-100">
                  Pending
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-center sm:text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-amber-300 ring-1 ring-amber-400/30">
                RESULT PENDING
              </span>
              <p className="text-sm sm:text-base font-semibold text-white">
                The result has not been announced yet. Stay tuned!
              </p>

              {/* Show actual draw date ONLY from database (never invent a countdown) */}
              {hasDrawDate && (
                <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/25 bg-indigo-950/60 px-3 py-1.5 text-xs text-indigo-100">
                  <motion.span
                    animate={reducedMotion ? undefined : { rotate: [0, 8, -8, 0] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                    className="inline-flex text-amber-300"
                  >
                  </motion.span>

                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Right: Curious Lottie Character holding ticket & clock */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <CharacterStage variant="PENDING" reducedMotion={reducedMotion} />
          <p className="mt-2 text-center text-xs font-medium text-indigo-200/80">
            Draw: <span className="font-semibold text-white">{ticket.lottery.lotteryName}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
