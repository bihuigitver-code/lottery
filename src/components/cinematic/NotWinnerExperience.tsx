"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, RotateCcw, Sparkles, Star, Ticket as TicketIcon } from "lucide-react";
import type { PublicTicketResult } from "@/components/TicketResultCard";
import { CelebrationCanvas } from "@/components/cinematic/CelebrationCanvas";
import { CinematicTicket3D } from "@/components/cinematic/CinematicTicket3D";
import { CharacterStage } from "@/components/cinematic/CharacterStage";

interface NotWinnerExperienceProps {
  ticket: PublicTicketResult;
  shouldPlayIntro: boolean;
  replayNonce: number;
  reducedMotion: boolean;
  onReplay: () => void;
  onIntroComplete: () => void;
}

export function NotWinnerExperience({
  ticket,
  shouldPlayIntro,
  replayNonce,
  reducedMotion,
  onReplay,
  onIntroComplete,
}: NotWinnerExperienceProps) {
  const [step, setStep] = useState<number>(() =>
    shouldPlayIntro && !reducedMotion ? 0 : 3
  );

  useEffect(() => {
    if (!shouldPlayIntro || reducedMotion) {
      return;
    }

    const t1 = setTimeout(() => setStep(1), 750);
    const t2 = setTimeout(() => setStep(2), 1850);
    const t3 = setTimeout(() => {
      setStep(3);
      onIntroComplete();
    }, 2650);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [shouldPlayIntro, replayNonce, reducedMotion, onIntroComplete]);

  return (
    <section
      aria-label="Hopeful Lottery Draw Experience"
      className="relative overflow-hidden rounded-[2rem] border border-violet-300/25 bg-gradient-to-br from-[#060c1f] via-[#131138] to-[#1d1847] px-5 py-8 sm:px-10 sm:py-10 text-white shadow-[0_24px_70px_-15px_rgba(30,27,75,0.55)]"
    >
      {/* Calm Midnight-Blue & Purple Atmospheric Transition */}
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? { opacity: 0.45 } : { opacity: 0 }}
        animate={{ opacity: 0.48 }}
        transition={{ duration: 1.8 }}
        className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-radial from-violet-500/35 via-indigo-600/20 to-transparent blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? { opacity: 0.35 } : { opacity: 0 }}
        animate={{ opacity: 0.38 }}
        transition={{ duration: 2.2 }}
        className="pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-radial from-amber-300/20 via-indigo-500/15 to-transparent blur-3xl"
      />

      {/* Fading Golden Embers + Shooting Star Canvas */}
      <CelebrationCanvas
        mode="NOT_WINNER"
        active={true}
        reducedMotion={reducedMotion}
        className="z-10"
      />

      {/* Top Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 mb-7">
        <span className="inline-flex items-center gap-2 rounded-full border border-violet-300/30 bg-violet-400/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-violet-200 backdrop-blur-md">
          <Star className="h-3.5 w-3.5 text-amber-200" />
          Draw Completed &bull; Keep Shining
        </span>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-violet-100 hover:bg-white/15 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Replay Sequence</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="relative z-20 grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          {/* Staggered Emotional Story Copy */}
          <div className="space-y-3">
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, filter: "blur(8px)", y: 8 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{ duration: 0.75 }}
              className="text-xs sm:text-sm font-bold uppercase tracking-[0.24em] text-indigo-200/85"
            >
              THIS TIME, IT WASN&apos;T YOUR TURN...
            </motion.p>

            <motion.h2
              initial={reducedMotion ? false : { opacity: 0, filter: "blur(10px)", y: 12 }}
              animate={
                step >= 1 || reducedMotion
                  ? { opacity: 1, filter: "blur(0px)", y: 0 }
                  : { opacity: 0, y: 12 }
              }
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-2xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-violet-100 to-amber-200 bg-clip-text text-transparent"
            >
              BUT EVERY NEW DAY BRINGS A NEW POSSIBILITY.
            </motion.h2>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={step >= 2 || reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.65 }}
              className="inline-flex items-center gap-2 rounded-full bg-amber-300/15 px-4 py-1.5 text-sm sm:text-base font-extrabold tracking-wider text-amber-200 ring-1 ring-amber-300/30"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              BETTER LUCK NEXT TIME!
            </motion.p>
          </div>

          {/* Slowly Floating Ticket */}
          <div className="py-1">
            <CinematicTicket3D
              ticket={ticket}
              mode="not_winner"
              reducedMotion={reducedMotion}
            />
          </div>

          {/* Glowing Fresh "New Opportunity" Ticket Illustration + Encouraging CTA */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={step >= 3 || reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.65 }}
            className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-amber-200/25 bg-gradient-to-r from-indigo-500/15 via-violet-500/15 to-amber-400/15 p-4 sm:p-5 backdrop-blur-md"
          >
            <div className="flex items-center gap-4">
              {/* Animated New Ticket Illustration with Subtle Glow */}
              <motion.div
                animate={
                  reducedMotion
                    ? undefined
                    : { y: [0, -4, 0], rotate: [-2, 2, -2] }
                }
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="relative flex h-14 w-20 shrink-0 items-center justify-center rounded-xl border border-amber-200/50 bg-gradient-to-br from-amber-300/25 via-indigo-400/25 to-violet-500/30 shadow-[0_0_25px_rgba(251,191,36,0.28)]"
              >
                <TicketIcon className="h-6 w-6 text-amber-200" />
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-300 text-[9px] font-black text-slate-950">
                  +
                </span>
              </motion.div>

              <div className="text-left">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-200">
                  Fresh Opportunity Awaits
                </p>
                <p className="mt-0.5 text-xs sm:text-sm text-indigo-100/90 leading-snug">
                  Your next lucky draw could be just around the corner. Explore active draws anytime.
                </p>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-400/20 transition hover:brightness-105"
            >
              <span>Explore New Draws</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
        </div>

        {/* Right: Hopeful Lottie Character looking toward shooting star */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <CharacterStage variant="NOT_WINNER" reducedMotion={reducedMotion} />
          <p className="mt-2 text-center text-xs font-medium text-violet-200/80">
            Stay hopeful, <span className="font-semibold text-white">{ticket.user.name}</span> &mdash; brighter draws ahead
          </p>
        </div>
      </div>
    </section>
  );
}
