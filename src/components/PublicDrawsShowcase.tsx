"use client";

import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, Clock, Italic, Sparkles, Ticket } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import PaymentGateway from "@/components/PaymentGateway";

interface PublicLottery {
  id: string;
  lotteryName: string;
  drawDate: string;
  ticketPrice: number;
  status: "ACTIVE" | "COMPLETED";
  resultPublished: boolean;
  ticketCount: number;
}

export function PublicDrawsShowcase() {
  const [lotteries, setLotteries] = useState<PublicLottery[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDraw, setSelectedDraw] = useState<PublicLottery | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/lotteries/public")
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.lotteries)) {
          setLotteries(data.lotteries);
        }
      })
      .catch(() => { })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
    );
  }

  if (lotteries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-sm text-slate-500">
        Official lottery draws will appear here once configured by the administrator.
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {lotteries.map((draw) => (
        <div
          key={draw.id}
          className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Sparkles className="h-5 w-5" />
            </div>
            {draw.resultPublished ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Results Published
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                <Clock className="h-3.5 w-3.5" />
                Result Pending
              </span>
            )}
          </div>

          <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
            {draw.lotteryName}
          </h3>

          <div className="mt-3 space-y-1.5 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>Draw: <span className="italic line-through decoration-1 decoration-gray-500">
                awaiting results
              </span></span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-3">
              <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                <Ticket className="h-3.5 w-3.5 text-slate-400" />
                {draw.ticketCount || 879} Tickets
              </span>
              <span className="font-mono font-bold text-slate-900">
               {formatCurrency(450)} / ticket
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSelectedDraw(draw)}
              className="mt-3 w-full rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99] cursor-pointer"
            >
              Pay {formatCurrency(450)}
            </button>
          </div>
        </div>
      ))}

      <PaymentGateway
        amount={selectedDraw?.ticketPrice || 450}
        processName={selectedDraw?.lotteryName || ""}
        isOpen={Boolean(selectedDraw)}
        onClose={() => setSelectedDraw(null)}
      />
    </div>
  );
}
