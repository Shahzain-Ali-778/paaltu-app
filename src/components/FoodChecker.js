"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShieldCheck, Sparkles } from "lucide-react";
import { SPECIES } from "@/lib/pets";
import { VERDICT_STYLE } from "@/lib/verdicts";

const EXAMPLES = ["Doodh", "Roti", "Chicken bones", "Boiled egg", "Aam", "Hari mirch"];

export default function FoodChecker({ pets, initialPetId }) {
  const router = useRouter();
  const [petId, setPetId] = useState(initialPetId ?? pets[0]?.id);
  const [food, setFood] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const pet = pets.find((p) => p.id === petId);

  async function check(text) {
    const query = (text ?? food).trim();
    if (!query || !petId) return;
    setFood(query);
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/food-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petId, food: query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult({ ...data, food: query, petName: pet?.name });
      router.refresh(); // update the "Recent checks" list
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Which pet? */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {pets.map((p) => (
          <button
            key={p.id}
            onClick={() => { setPetId(p.id); setResult(null); }}
            className={`shrink-0 rounded-full px-5 py-3 text-sm font-medium ${
              p.id === petId ? "bg-ink text-white" : "bg-white text-ink"
            }`}
          >
            {SPECIES[p.species].emoji} {p.name}
          </button>
        ))}
      </div>

      {/* Search box */}
      <form
        onSubmit={(e) => { e.preventDefault(); check(); }}
        className="flex items-center gap-2 rounded-full bg-white p-2 pl-5"
      >
        <Search size={18} className="text-muted" />
        <input
          value={food}
          onChange={(e) => setFood(e.target.value)}
          placeholder={`Can ${pet?.name ?? "my pet"} eat…?`}
          maxLength={200}
          className="min-w-0 flex-1 bg-transparent py-2 outline-none"
        />
        <button
          disabled={loading || !food.trim()}
          className="rounded-full bg-brand px-5 py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? "…" : "Check"}
        </button>
      </form>

      {/* Quick examples */}
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => check(ex)}
            className="rounded-full border border-black/10 px-3 py-1.5 text-sm text-ink/70"
          >
            {ex}
          </button>
        ))}
      </div>

      {loading && (
        <div className="animate-pulse rounded-[1.75rem] bg-white p-6 text-center text-muted">
          Checking safety rules and asking Paaltu AI…
        </div>
      )}

      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {result?.notFood && (
        <div className="rounded-[1.75rem] bg-white p-6 text-sm">{result.reason}</div>
      )}

      {result && !result.notFood && <ResultCard result={result} />}
    </div>
  );
}

function ResultCard({ result }) {
  const style = VERDICT_STYLE[result.verdict];
  // Extra detail per food (skip any line that just repeats the main reason)
  const extraItems = (result.items ?? []).filter((item) => item.reason !== result.reason);
  const showItems = result.items?.length > 1 && extraItems.length > 0;

  return (
    <div className="overflow-hidden rounded-[1.75rem] bg-white">
      <div className={`${style.bg} flex items-center gap-3 p-5`}>
        <style.Icon className={style.text} size={32} />
        <div>
          <p className={`text-xl font-semibold ${style.text}`}>{style.label}</p>
          <p className="text-sm text-ink/70">
            {result.food} for {result.petName}
          </p>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <p className="leading-relaxed">{result.reason}</p>

        {showItems && (
          <ul className="space-y-2">
            {extraItems.map((item) => {
              const s = VERDICT_STYLE[item.verdict];
              return (
                <li key={item.food} className="flex gap-3 rounded-2xl bg-cream p-3 text-sm">
                  <s.Icon size={18} className={`mt-0.5 shrink-0 ${s.text}`} />
                  <span>
                    <b>{item.food}:</b> {item.reason}
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <p className="flex items-center gap-1.5 text-xs text-muted">
          {result.decidedBy === "rules" ? (
            <><ShieldCheck size={14} /> Decided by Paaltu safety rules (toxic-food list)</>
          ) : (
            <><Sparkles size={14} /> Checked by Paaltu AI, with safety rules applied</>
          )}
        </p>

        {result.verdict === "bad" && (
          <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-800">
            <b>Already eaten some?</b> Don&apos;t wait for symptoms. Contact a vet now.
            <Link href="/vet" className="mt-3 block rounded-full bg-red-600 py-3 text-center font-medium text-white">
              Find a vet
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}