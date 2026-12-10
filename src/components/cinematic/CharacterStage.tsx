"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LottieLight } from "lottie-react";
import type { PublicResultState } from "@/lib/utils";

interface CharacterStageProps {
  variant: PublicResultState;
  reducedMotion?: boolean;
  className?: string;
}

export function CharacterStage({
  variant,
  reducedMotion = false,
  className = "",
}: CharacterStageProps) {
  const [animationData, setAnimationData] = useState<object | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAsset() {
      if (variant === "WINNER") {
        const mod = await import("@/lib/animations/lottie/winnerLottie");
        if (active) setAnimationData(mod.winnerCharacterLottie);
      } else if (variant === "PENDING") {
        const mod = await import("@/lib/animations/lottie/pendingLottie");
        if (active) setAnimationData(mod.pendingCharacterLottie);
      } else {
        const mod = await import("@/lib/animations/lottie/notWinnerLottie");
        if (active) setAnimationData(mod.notWinnerCharacterLottie);
      }
    }

    loadAsset();
    return () => {
      active = false;
    };
  }, [variant]);

  const glowClass =
    variant === "WINNER"
      ? "from-amber-400/35 via-emerald-400/20 to-transparent"
      : variant === "PENDING"
        ? "from-indigo-400/30 via-amber-400/15 to-transparent"
        : "from-violet-400/25 via-indigo-400/15 to-transparent";

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.88, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 180, damping: 20 }}
      className={`relative flex items-center justify-center ${className}`}
    >
      {/* Ambient radial halo behind character */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-2 rounded-full bg-radial ${glowClass} blur-2xl`}
      />

      <div className="relative h-44 w-44 sm:h-52 sm:w-52">
        {animationData ? (
          <LottieLight
            src={animationData}
            loop={!reducedMotion}
            autoplay={!reducedMotion}
            className="h-full w-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)]"
          />
        ) : (
          <div className="h-full w-full rounded-full bg-white/5 animate-pulse" />
        )}
      </div>
    </motion.div>
  );
}
