"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

export function WinnerCelebration() {
  useEffect(() => {
    let cancelled = false;

    const launchConfetti = () => {
      if (cancelled) return;
      confetti({
        particleCount: 65,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#10b981", "#f59e0b", "#6366f1", "#fbbf24", "#34d399"],
      });

      setTimeout(() => {
        if (cancelled) return;
        confetti({
          particleCount: 45,
          angle: 60,
          spread: 55,
          origin: { x: 0.15, y: 0.65 },
          colors: ["#f59e0b", "#10b981", "#fbbf24"],
        });
        confetti({
          particleCount: 45,
          angle: 120,
          spread: 55,
          origin: { x: 0.85, y: 0.65 },
          colors: ["#f59e0b", "#10b981", "#6366f1"],
        });
      }, 320);
    };

    launchConfetti();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
