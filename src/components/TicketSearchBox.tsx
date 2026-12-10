"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, Search } from "lucide-react";
import { validateSearchInput } from "@/lib/utils";

interface TicketSearchBoxProps {
  initialQuery?: string;
  compact?: boolean;
  hideHint?: boolean;
}

export function TicketSearchBox({
  initialQuery = "",
  compact = false,
  hideHint = false,
}: TicketSearchBoxProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateSearchInput(query);
    if (!validation.valid) {
      setError(validation.error ?? "Please enter a valid Ticket Number or Mobile Number.");
      return;
    }

    setError(null);
    setSubmitting(true);
    router.push(`/dashboard?q=${encodeURIComponent(validation.trimmed)}`);
    // Reset submitting shortly in case user stays on same page route with identical query
    setTimeout(() => setSubmitting(false), 600);
  };

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className={`relative flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-xl shadow-indigo-950/5 transition-all focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 ${
          compact ? "max-w-2xl" : "max-w-2xl mx-auto"
        }`}
      >
        <div className="relative flex flex-1 items-center">
          <Search className="pointer-events-none absolute left-3.5 h-5 w-5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. LV-2026-1001 or 9876543210"
            aria-label="Ticket Number or Mobile Number"
            className="w-full rounded-xl bg-transparent py-3 pl-11 pr-4 text-sm sm:text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 px-6 py-3 text-sm sm:text-base font-semibold text-white shadow-md shadow-indigo-600/25 transition-all hover:brightness-110 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Checking...</span>
            </>
          ) : (
            <>
              <span>Search</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {!hideHint && (
        <div
          className={`mt-3 flex flex-col sm:flex-row sm:items-center gap-2 ${
            compact ? "justify-start" : "justify-center"
          }`}
        >
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            Enter your Ticket Number to check your lottery result. You can also search by your
            registered Mobile Number.
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className={`mt-3 inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-rose-700 ${
            compact ? "" : "mx-auto"
          }`}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
