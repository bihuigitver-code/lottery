"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  FastForward,
} from "lucide-react";
import type { PublicTicketResult } from "@/components/TicketResultCard";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CelebrationCanvas } from "@/components/cinematic/CelebrationCanvas";
import { CinematicTicket3D } from "@/components/cinematic/CinematicTicket3D";
import { CharacterStage } from "@/components/cinematic/CharacterStage";
import { playCelebrationFanfare } from "@/lib/animations/celebrationSound";

interface WinnerExperienceProps {
  ticket: PublicTicketResult;
  shouldPlayIntro: boolean;
  replayNonce: number;
  reducedMotion: boolean;
  onReplay: () => void;
  onIntroComplete: () => void;
}

type WinnerStage = "mystery" | "shake" | "flip" | "wait_text" | "celebrate";

export function WinnerExperience({
  ticket,
  shouldPlayIntro,
  replayNonce,
  reducedMotion,
  onReplay,
  onIntroComplete,
}: WinnerExperienceProps) {
  const [stage, setStage] = useState<WinnerStage>(() =>
    shouldPlayIntro && !reducedMotion ? "mystery" : "celebrate"
  );
  const [showFlash, setShowFlash] = useState(false);
  const [displayedAmount, setDisplayedAmount] = useState<number>(() =>
    shouldPlayIntro && !reducedMotion ? 0 : ticket.winningAmount
  );
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [canvasActive, setCanvasActive] = useState(() => !reducedMotion);
  const soundCleanupRef = useRef<(() => void) | null>(null);
  const confettiFiredRef = useRef(false);

  // Orchestrate the emotional timeline when intro runs or replays
  useEffect(() => {
    confettiFiredRef.current = false;

    if (!shouldPlayIntro || reducedMotion) {
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];

    timers.push(setTimeout(() => setStage("shake"), 550));
    timers.push(
      setTimeout(() => {
        setStage("flip");
        setShowFlash(true);
      }, 1550)
    );
    timers.push(setTimeout(() => setShowFlash(false), 2050));
    timers.push(setTimeout(() => setStage("wait_text"), 2000));
    timers.push(
      setTimeout(() => {
        setStage("celebrate");
        onIntroComplete();
      }, 3150)
    );

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [shouldPlayIntro, replayNonce, reducedMotion, onIntroComplete]);

  // Fire full-screen confetti burst when entering "wait_text" / "celebrate"
  useEffect(() => {
    if (reducedMotion) return;
    if (stage !== "wait_text" && stage !== "celebrate") return;
    if (confettiFiredRef.current) return;
    confettiFiredRef.current = true;

    // Only fire big full-screen burst when actively playing the reveal
    if (!shouldPlayIntro && replayNonce === 0) return;

    const fire = () => {
      confetti({
        particleCount: 85,
        spread: 95,
        origin: { y: 0.55 },
        colors: ["#FBBF24", "#FDE047", "#10B981", "#34D399", "#A78BFA"],
      });

      setTimeout(() => {
        confetti({
          particleCount: 55,
          angle: 60,
          spread: 65,
          origin: { x: 0.08, y: 0.65 },
          colors: ["#FBBF24", "#FEF08A", "#10B981"],
        });
        confetti({
          particleCount: 55,
          angle: 120,
          spread: 65,
          origin: { x: 0.92, y: 0.65 },
          colors: ["#FBBF24", "#FEF08A", "#10B981"],
        });
      }, 320);

      setTimeout(() => {
        confetti({
          particleCount: 70,
          spread: 110,
          startVelocity: 42,
          origin: { x: 0.5, y: 0.4 },
          colors: ["#FBBF24", "#F59E0B", "#34D399", "#FFFBEB"],
        });
      }, 850);
    };

    fire();
  }, [stage, reducedMotion, shouldPlayIntro, replayNonce]);

  // Animated counting effect for admin-assigned prize money
  useEffect(() => {
    if (stage !== "celebrate" || reducedMotion) return;

    const controls = animate(0, ticket.winningAmount, {
      duration: 2.0,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayedAmount(Math.round(latest));
      },
      onComplete: () => {
        setDisplayedAmount(ticket.winningAmount);
      },
    });

    return () => controls.stop();
  }, [stage, ticket.winningAmount, reducedMotion, replayNonce]);

  const effectiveAmount = reducedMotion ? ticket.winningAmount : displayedAmount;

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      soundCleanupRef.current?.();
    };
  }, []);

  const handleToggleSound = () => {
    if (soundEnabled) {
      soundCleanupRef.current?.();
      soundCleanupRef.current = null;
      setSoundEnabled(false);
    } else {
      soundCleanupRef.current?.();
      soundCleanupRef.current = playCelebrationFanfare();
      setSoundEnabled(true);
    }
  };

  const handleSkipIntro = () => {
    setShowFlash(false);
    setStage("celebrate");
    setDisplayedAmount(ticket.winningAmount);
    onIntroComplete();
  };

  const isIntroTheater = stage !== "celebrate";
  const ticketMode =
    stage === "mystery"
      ? "winner_mystery"
      : stage === "shake"
        ? "winner_shake"
        : "winner_flipped";

  return (
    <section
      aria-label="Winner Jackpot Celebration"
      className="relative overflow-hidden rounded-[2rem] p-[2px] shadow-[0_28px_80px_-15px_rgba(245,158,11,0.42)]"
    >
      {/* Animated Golden Glowing Border */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-[2rem] ${
          reducedMotion ? "bg-amber-400/60" : "winner-glow-border"
        }`}
      />

      <div className="relative overflow-hidden rounded-[calc(2rem-2px)] bg-gradient-to-br from-[#070b18] via-[#130f26] to-[#1f1305] px-5 py-8 sm:px-10 sm:py-10 text-white">
        {/* Slight Darkening Cinema Vignette during intro */}
        <AnimatePresence>
          {isIntroTheater && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.72 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-30 bg-slate-950/80 backdrop-blur-[2px]"
            />
          )}
        </AnimatePresence>

        {/* Bright Golden Flash */}
        <AnimatePresence>
          {showFlash && !reducedMotion && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.95, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-40 bg-radial from-amber-100 via-amber-300/80 to-transparent"
            />
          )}
        </AnimatePresence>

        {/* Canvas Fireworks, Gold Coins & Sparkling Stars */}
        <CelebrationCanvas
          mode="WINNER"
          active={canvasActive && (stage === "wait_text" || stage === "celebrate")}
          reducedMotion={reducedMotion}
          className="z-10"
        />

        {/* Top Control Bar */}
        <div className="relative z-40 flex flex-wrap items-center justify-between gap-3 mb-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-amber-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Official Jackpot Result
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundEnabled ? "Mute celebration sound" : "Play celebration sound"}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                soundEnabled
                  ? "border-amber-400/60 bg-amber-400/20 text-amber-200"
                  : "border-white/15 bg-white/10 text-slate-200 hover:bg-white/15"
              }`}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                  <span>Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>Play Sound</span>
                </>
              )}
            </button>

            {isIntroTheater ? (
              <button
                type="button"
                onClick={handleSkipIntro}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/20 cursor-pointer"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span>Skip</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setCanvasActive(true);
                  onReplay();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/30 bg-white/10 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-white/15 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay Celebration</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Cinematic Stage */}
        <div className="relative z-40">
          <AnimatePresence mode="wait">
            {stage !== "celebrate" ? (
              <motion.div
                key="intro-theater"
                initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04, filter: "blur(6px)" }}
                transition={{ duration: 0.45 }}
                className="flex min-h-[340px] flex-col items-center justify-center py-6 text-center space-y-7"
              >
                <CinematicTicket3D
                  ticket={ticket}
                  mode={ticketMode}
                  reducedMotion={reducedMotion}
                />

                <AnimatePresence mode="wait">
                  {stage === "mystery" && (
                    <motion.p
                      key="txt-mystery"
                      initial={{ opacity: 0, filter: "blur(8px)", y: 8 }}
                      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="text-sm sm:text-base font-semibold uppercase tracking-[0.25em] text-amber-200/80"
                    >
                      Unlocking Your Official Ticket...
                    </motion.p>
                  )}
                  {stage === "shake" && (
                    <motion.p
                      key="txt-shake"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-base sm:text-lg font-bold uppercase tracking-[0.22em] text-amber-300"
                    >
                      Hold On... Something Big Is Happening!
                    </motion.p>
                  )}
                  {(stage === "flip" || stage === "wait_text") && (
                    <motion.div
                      key="txt-wait-you-won"
                      initial={{ opacity: 0, scale: 0.65, filter: "blur(10px)" }}
                      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                      transition={{ type: "spring", stiffness: 220, damping: 14 }}
                      className="space-y-2"
                    >
                      <h2 className="text-4xl sm:text-6xl font-black tracking-tight bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(251,191,36,0.5)]">
                        WAIT... YOU WON!
                      </h2>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="celebrate-hero"
                initial={reducedMotion ? false : { opacity: 0, y: 18, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="grid items-center gap-8 lg:grid-cols-12"
              >
                {/* Left/Center: Dramatic Winner Announcement + Prize Counter */}
                <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2.5">
                    {/* Rising Golden Trophy Animation */}
                    <motion.div
                      initial={reducedMotion ? false : { y: 40, scale: 0.5, opacity: 0 }}
                      animate={{ y: 0, scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.1 }}
                      className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-200 via-amber-400 to-yellow-600 text-slate-950 shadow-[0_0_32px_rgba(251,191,36,0.55)] ring-4 ring-amber-300/30"
                    >
                      <Trophy className="h-7 w-7" />
                    </motion.div>

                    <div className="text-left">
                      <motion.p
                        initial={reducedMotion ? false : { opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 }}
                        className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.26em] text-emerald-300"
                      >
                        CONGRATULATIONS!
                      </motion.p>
                      <motion.h2
                        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        className="text-3xl sm:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-amber-100 to-amber-300 bg-clip-text text-transparent"
                      >
                        YOU ARE A WINNER!
                      </motion.h2>
                    </div>
                  </div>

                  {/* Animated Counting Prize Card */}
                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.35, type: "spring", stiffness: 170, damping: 18 }}
                    className="relative overflow-hidden rounded-2xl border border-amber-300/40 bg-gradient-to-br from-amber-400/15 via-white/[0.06] to-emerald-500/15 p-5 sm:p-6 backdrop-blur-md"
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-200/90">
                      Winning Prize Amount ($)
                    </p>
                    <p className="mt-2 font-mono text-4xl sm:text-6xl font-black tabular-nums tracking-tight text-amber-300 drop-shadow-[0_4px_20px_rgba(251,191,36,0.35)]">
                      {formatCurrency(effectiveAmount)}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-1 text-xs text-slate-200/90">
                      <span>
                        Ticket:{" "}
                        <strong className="font-mono text-amber-200">{ticket.ticketNumber}</strong>
                      </span>
                      <span>
                        Draw:{" "}
                        <strong className="text-white">{ticket.lottery.lotteryName}</strong>
                      </span>
                      <span>
                        Draw Date:{" "}
                        <strong className="text-emerald-200">
                          {formatDate(ticket.lottery.drawDate)}
                        </strong>
                      </span>
                    </div>
                  </motion.div>

                  {/* Flipped Winner Ticket Preview on desktop */}
                  <div className="pt-1">
                    <CinematicTicket3D
                      ticket={ticket}
                      mode="winner_flipped"
                      reducedMotion={reducedMotion}
                    />
                  </div>
                </div>

                {/* Right: Celebratory Human-Like Lottie Character */}
                <div className="lg:col-span-5 flex flex-col items-center justify-center">
                  <CharacterStage variant="WINNER" reducedMotion={reducedMotion} />
                  <motion.p
                    initial={reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.55 }}
                    className="mt-2 text-center text-xs font-semibold tracking-wide text-amber-200/80"
                  >
                    Verified Winner: <span className="text-white">{ticket.user.name}</span>
                  </motion.p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
