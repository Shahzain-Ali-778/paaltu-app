"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import MessageText from "@/components/MessageText";

export default function LogSummary({ pet }) {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);

  async function run() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/log-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petId: pet.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSummary(data.summary);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-[1.75rem] bg-lavender p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-medium">AI health summary</p>
          <p className="text-sm text-ink/70">Patterns from the last 30 days</p>
        </div>
        <button
          onClick={run}
          disabled={loading}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          <Sparkles size={16} /> {loading ? "Reading…" : summary ? "Refresh" : "Summarise"}
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      {summary && (
        <div className="mt-4 rounded-2xl bg-white p-4 text-sm leading-relaxed">
          <MessageText text={summary} />
        </div>
      )}
    </div>
  );
}
