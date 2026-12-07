"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SPECIES } from "@/lib/pets";

export default function StartLiveChat({ pets }) {
  const router = useRouter();
  const [petId, setPetId] = useState(pets[0]?.id ?? null);
  const [topic, setTopic] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function start(e) {
    e.preventDefault();
    if (!topic.trim()) return;
    setSaving(true);
    setError(null);

    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("expert_threads")
      .insert({ pet_id: petId, topic: topic.trim() })
      .select("id")
      .single();

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }
    router.push(`/live/${data.id}`);
  }

  return (
    <form onSubmit={start} className="space-y-4 rounded-[1.75rem] bg-white p-5">
      <div>
        <p className="font-medium">Talk to a vet now</p>
        <p className="text-sm text-muted">A vet from our partner clinic will join the chat.</p>
      </div>

      {pets.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {pets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPetId(p.id)}
              className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-medium ${
                p.id === petId ? "bg-ink text-white" : "bg-cream text-ink"
              }`}
            >
              {SPECIES[p.species].emoji} {p.name}
            </button>
          ))}
        </div>
      )}

      <input
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        maxLength={120}
        required
        placeholder="What's the problem? e.g. Kitten not eating since morning"
        className="w-full rounded-2xl border border-black/10 bg-cream px-4 py-3 outline-none focus:border-brand focus:bg-white"
      />

      {error && <p className="text-sm text-red-700">{error}</p>}

      <button
        disabled={saving || !topic.trim()}
        className="w-full rounded-full bg-brand py-3.5 font-medium text-white transition hover:bg-brand-dark disabled:opacity-50"
      >
        {saving ? "Starting…" : "Start live chat"}
      </button>
    </form>
  );
}
