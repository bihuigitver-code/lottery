"use client";

import { useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import { Sparkles, Clock, Star } from "lucide-react";
import type { PublicTicketResult } from "@/components/TicketResultCard";
import { useRevealTrigger } from "@/lib/animations/useRevealTrigger";

const WinnerExperience = dynamic(
  () =>
    import("@/components/cinematic/WinnerExperience").then(
      (m) => m.WinnerExperience
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[420px] rounded-[2rem] bg-slate-950/90 animate-pulse border border-amber-400/20" />
    ),
  }
);

const PendingExperience = dynamic(
  () =>
    import("@/components/cinematic/PendingExperience").then(
      (m) => m.PendingExperience
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[400px] rounded-[2rem] bg-indigo-950/90 animate-pulse border border-indigo-400/20" />
    ),
  }
);

const NotWinnerExperience = dynamic(
  () =>
    import("@/components/cinematic/NotWinnerExperience").then(
      (m) => m.NotWinnerExperience
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[400px] rounded-[2rem] bg-slate-900/90 animate-pulse border border-violet-400/20" />
    ),
  }
);

function pickDefaultTicket(tickets: PublicTicketResult[]): PublicTicketResult | null {
  if (tickets.length === 0) return null;
  const winners = tickets
    .filter((t) => t.resultState === "WINNER")
    .sort((a, b) => b.winningAmount - a.winningAmount);
  if (winners.length > 0) return winners[0];

  const pending = tickets.find((t) => t.resultState === "PENDING");
  if (pending) return pending;

  return tickets[0];
}

interface CinematicResultStageProps {
  tickets: PublicTicketResult[];
  selectedTicketId?: string | null;
  onSelectTicket?: (ticketId: string) => void;
  externalReplayCount?: number;
}

function ActiveExperienceHost({
  activeTicket,
  externalReplayCount,
}: {
  activeTicket: PublicTicketResult;
  externalReplayCount: number;
}) {
  const {
    shouldPlayIntro,
    replayNonce,
    prefersReducedMotion,
    replay,
    finishIntro,
  } = useRevealTrigger(
    activeTicket.id,
    activeTicket.resultState,
    activeTicket.winningAmount
  );

  // Trigger replay when user clicks "Replay Reveal" on an individual card
  useEffect(() => {
    if (externalReplayCount > 0) {
      replay();
    }
  }, [externalReplayCount, replay]);

  if (activeTicket.resultState === "WINNER") {
    return (
      <WinnerExperience
        key={`${activeTicket.id}-winner-${replayNonce}`}
        ticket={activeTicket}
        shouldPlayIntro={shouldPlayIntro}
        replayNonce={replayNonce}
        reducedMotion={prefersReducedMotion}
        onReplay={replay}
        onIntroComplete={finishIntro}
      />
    );
  }

  if (activeTicket.resultState === "PENDING") {
    return (
      <PendingExperience
        key={`${activeTicket.id}-pending-${replayNonce}`}
        ticket={activeTicket}
        shouldPlayIntro={shouldPlayIntro}
        replayNonce={replayNonce}
        reducedMotion={prefersReducedMotion}
        onReplay={replay}
        onIntroComplete={finishIntro}
      />
    );
  }

  return (
    <NotWinnerExperience
      key={`${activeTicket.id}-not-winner-${replayNonce}`}
      ticket={activeTicket}
      shouldPlayIntro={shouldPlayIntro}
      replayNonce={replayNonce}
      reducedMotion={prefersReducedMotion}
      onReplay={replay}
      onIntroComplete={finishIntro}
    />
  );
}

export function CinematicResultStage({
  tickets,
  selectedTicketId,
  onSelectTicket,
  externalReplayCount = 0,
}: CinematicResultStageProps) {
  const activeTicket = useMemo(() => {
    if (selectedTicketId) {
      const found = tickets.find((t) => t.id === selectedTicketId);
      if (found) return found;
    }
    return pickDefaultTicket(tickets);
  }, [tickets, selectedTicketId]);

  if (!activeTicket) return null;

  return (
    <div id="cinematic-result-stage" className="space-y-3">
      {/* Multi-ticket switcher when user looked up by mobile number */}
      {tickets.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-2xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Cinematic Spotlight ({tickets.length} tickets)
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {tickets.map((t) => {
              const isSelected = t.id === activeTicket.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTicket?.(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isSelected
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {t.resultState === "WINNER" ? (
                    <Sparkles className="h-3 w-3 text-amber-400" />
                  ) : t.resultState === "PENDING" ? (
                    <Clock className="h-3 w-3 text-indigo-400" />
                  ) : (
                    <Star className="h-3 w-3 text-violet-400" />
                  )}
                  <span className="font-mono">{t.ticketNumber}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Strictly render ONLY the experience matching the database resultState */}
      <ActiveExperienceHost
        key={`${activeTicket.id}:${activeTicket.resultState}:${activeTicket.winningAmount}`}
        activeTicket={activeTicket}
        externalReplayCount={externalReplayCount}
      />
    </div>
  );
}
