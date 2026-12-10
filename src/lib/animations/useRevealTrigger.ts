"use client";

import { useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { PublicResultState } from "@/lib/utils";

interface RevealState {
  shouldPlayIntro: boolean;
  replayNonce: number;
}

export function useRevealTrigger(
  ticketId: string,
  resultState: PublicResultState,
  winningAmount: number
) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const signature = `${resultState}:${winningAmount}`;
  const storageKey = `lv_cinematic_seen_${ticketId}`;

  const [state, setState] = useState<RevealState>(() => {
    if (typeof window === "undefined") {
      return { shouldPlayIntro: false, replayNonce: 0 };
    }
    try {
      const seen = window.sessionStorage.getItem(storageKey);
      const isNewOrChanged = seen !== signature;
      return {
        shouldPlayIntro: isNewOrChanged && !prefersReducedMotion,
        replayNonce: 0,
      };
    } catch {
      return { shouldPlayIntro: !prefersReducedMotion, replayNonce: 0 };
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(storageKey, signature);
    } catch {
      // Ignore storage access errors in private browsing
    }
  }, [storageKey, signature]);

  const replay = useCallback(() => {
    setState((prev) => ({
      shouldPlayIntro: !prefersReducedMotion,
      replayNonce: prev.replayNonce + 1,
    }));
  }, [prefersReducedMotion]);

  const finishIntro = useCallback(() => {
    setState((prev) =>
      prev.shouldPlayIntro ? { ...prev, shouldPlayIntro: false } : prev
    );
  }, []);

  return {
    shouldPlayIntro: state.shouldPlayIntro,
    replayNonce: state.replayNonce,
    prefersReducedMotion,
    replay,
    finishIntro,
  };
}
