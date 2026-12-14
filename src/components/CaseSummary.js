"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, RefreshCw } from "lucide-react";

const URGENCY = {
  emergency: { label: "🚨 Emergency", style: "bg-red-100 text-red-800" },
  soon:      { label: "See soon",     style: "bg-peach text-amber-800" },
  routine:   { label: "Routine",      style: "bg-mint text-green-800" },
};

// The AI briefing for the vet. If there's no summary yet and `auto` is on,
// it asks the server to make one as soon as the page opens.
export default function CaseSummary({ kind, id, summary, petName, forVet, auto = false, canRefresh = true }) {
  const router = useRouter();
  const [loading, setLoading] = useState(auto && !summary);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState(null);
  const started = useRef(false);
  const retry = useRef({ timer: null, count: 0 });

  async function generate(ifMissing = false) {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/case-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, ifMissing }),
    }).catch(() => null);
    const data = await res?.json().catch(() => ({}));

    if (res?.ok) {
      setWaiting(false);
      setLoading(false);
      router.refresh();
    } else if (data?.busy && ifMissing && retry.current.count < 8) {
      // Another request is making it right now (or one just failed): try again in 15 s
      retry.current.count += 1;
      setWaiting(true);
      setLoading(false);
      retry.current.timer = setTimeout(() => generate(true), 15000);
    } else {
      setWaiting(false);
      setError(data?.error ?? "Couldn't reach the server.");
      setLoading(false);
    }
  }

  // Make the summary automatically when the page opens (only if there isn't one)
  useEffect(() => {
    if (auto && !summary && !started.current) {
      started.current = true;
      generate(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, summary]);

  // Stop retrying when the page is closed
  useEffect(() => {
    const r = retry.current;
    return () => clearTimeout(r.timer);
  }, []);

  if (!summary) {
    return (
      <div className="rounded-[1.5rem] bg-lavender/60 p-4 text-sm">
        {loading || waiting ? (
          <p className="flex items-center gap-2">
            <Sparkles size={16} className="animate-pulse" /> Paaltu AI is preparing a case summary for the vet…
          </p>
        ) : (
          <>
            {error && <p className="mb-2 text-red-700">{error}</p>}
            <button onClick={() => generate()} className="flex items-center gap-2 font-medium text-ink">
              <Sparkles size={16} /> {error ? "Try again" : "Create AI case summary"}
            </button>
          </>
        )}
      </div>
    );
  }

  const urgency = URGENCY[summary.urgency] ?? URGENCY.routine;
  const s = summary.sources ?? {};

  return (
    <div className="space-y-3 rounded-[1.5rem] bg-lavender/60 p-4 text-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 font-medium">
          <Sparkles size={16} /> AI case summary
        </p>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${urgency.style}`}>{urgency.label}</span>
      </div>

      <p className="font-medium">{summary.headline}</p>

      {summary.key_points?.length > 0 && (
        <ul className="space-y-1">
          {summary.key_points.map((p, i) => <li key={i}>• {p}</li>)}
        </ul>
      )}

      {summary.red_flags?.length > 0 && (
        <div className="rounded-xl bg-white/70 p-3">
          <p className="mb-1 text-xs font-medium text-red-700">Warning signs</p>
          <ul className="space-y-1 text-red-800">
            {summary.red_flags.map((f, i) => <li key={i}>⚠️ {f}</li>)}
          </ul>
        </div>
      )}

      {forVet && summary.questions?.length > 0 && (
        <div className="rounded-xl bg-white/70 p-3">
          <p className="mb-1 text-xs font-medium text-muted">Questions to ask</p>
          <ul className="space-y-1">
            {summary.questions.map((q, i) => <li key={i}>? {q}</li>)}
          </ul>
        </div>
      )}

      <p className="text-[11px] text-ink/50">
        {forVet
          ? `From ${count(s.logs, "health log entry", "health log entries")}, ${count(s.questions, "AI chat question", "AI chat questions")} and ${count(s.foods, "risky food check", "risky food checks")}. AI can be wrong. Always confirm with the owner.`
          : `Shared with the vet so they know ${petName ?? "your pet"}'s history before replying.`}
      </p>

      {canRefresh && (
        <>
          {error && <p className="text-xs text-red-700">{error}</p>}
          <button
            onClick={() => generate()}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-medium text-brand disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            {loading ? "Updating…" : "Update summary"}
          </button>
        </>
      )}
    </div>
  );
}

// "1 health log entry" / "3 health log entries"
function count(n = 0, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}
