"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ENTRY_TYPES, APPETITE, MOOD, localToday } from "@/lib/healthLog";
import { detectEmergency } from "@/lib/safety/emergency";

export default function LogForm({ pet }) {
  const router = useRouter();
  const [type, setType] = useState("daily");
  const [appetite, setAppetite] = useState(null);
  const [mood, setMood] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [warning, setWarning] = useState(null);
  const [saved, setSaved] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    setSaving(true);
    setError(null);
    setWarning(null);
    setSaved(false);

    const weight = form.get("weight_kg");
    const entry = {
      pet_id: pet.id,
      log_date: form.get("log_date") || localToday(),
      entry_type: type,
      appetite: type === "daily" ? appetite : null,
      mood: type === "daily" ? mood : null,
      symptoms: String(form.get("symptoms") ?? "").trim() || null,
      weight_kg: weight ? Number(weight) : null,
      notes: String(form.get("notes") ?? "").trim() || null,
    };

    if (type === "weight" && !entry.weight_kg) {
      setError("Enter the weight.");
      setSaving(false);
      return;
    }
    if (type === "daily" && !entry.appetite && !entry.mood && !entry.notes) {
      setError("Pick appetite or mood, or write a note.");
      setSaving(false);
      return;
    }

    const supabase = createClient();
    const { error: saveError } = await supabase.from("health_logs").insert(entry);
    if (saveError) {
      setError(saveError.message);
      setSaving(false);
      return;
    }

    // A new weight also updates the pet's profile (the chatbot uses it)
    if (entry.weight_kg) {
      await supabase.from("pets").update({ weight_kg: entry.weight_kg }).eq("id", pet.id);
    }

    // Safety layer: does what they wrote sound like an emergency?
    const emergency = detectEmergency(`${entry.symptoms ?? ""} ${entry.notes ?? ""}`, pet.species);
    if (emergency) setWarning(emergency);

    // Reset the form
    formEl.reset();
    setAppetite(null);
    setMood(null);
    setSaving(false);
    setSaved(true);
    router.refresh(); // reload the timeline
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-[1.75rem] bg-white p-5">
      <p className="font-medium">Add to {pet.name}&apos;s log</p>

      {/* Entry type */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(ENTRY_TYPES).map(([key, t]) => (
          <button
            key={key}
            type="button"
            onClick={() => { setType(key); setSaved(false); }}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              type === key ? "bg-ink text-white" : "bg-cream text-ink"
            }`}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {type === "daily" && (
        <>
          <ChipGroup label="Appetite" options={APPETITE} value={appetite} onChange={setAppetite} />
          <ChipGroup label="Mood / behaviour" options={MOOD} value={mood} onChange={setMood} />
        </>
      )}

      {type === "symptom" && (
        <Field name="symptoms" label="What did you notice?" placeholder="e.g. vomited twice, sneezing, limping" required />
      )}

      {type === "weight" && (
        <Field
          name="weight_kg"
          label="Weight (kg)"
          type="number"
          step="0.01"
          min="0.01"
          placeholder={pet.species === "parrot" ? "e.g. 0.12 (= 120 g)" : "e.g. 3.5"}
        />
      )}

      <Field
        name="notes"
        label={type === "vaccine" ? "Which vaccine?" : type === "vet_visit" ? "What did the vet say?" : "Notes (optional)"}
        placeholder={type === "vaccine" ? "e.g. Rabies, 1st dose" : "Anything else worth remembering"}
        required={type === "vaccine" || type === "vet_visit"}
      />

      <Field name="log_date" label="Date" type="date" defaultValue={localToday()} max={localToday()} />

      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {warning && (
        <div className="rounded-2xl border-2 border-red-300 bg-red-50 p-4 text-sm text-red-900">
          <p className="font-semibold">🚨 This sounds urgent: {warning.title}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {warning.steps.map((s) => <li key={s}>{s}</li>)}
          </ul>
          <Link href="/vet" className="mt-3 block rounded-full bg-red-600 py-3 text-center font-medium text-white">
            Find a vet now
          </Link>
        </div>
      )}

      {saved && !warning && <p className="text-sm text-green-700">Saved ✓</p>}

      <button
        disabled={saving}
        className="w-full rounded-full bg-brand py-3.5 font-medium text-white transition hover:bg-brand-dark disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save entry"}
      </button>
    </form>
  );
}

function ChipGroup({ label, options, value, onChange }) {
  return (
    <div>
      <span className="mb-2 block text-sm font-medium">{label}</span>
      <div className="flex flex-wrap gap-2">
        {Object.entries(options).map(([key, text]) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(value === key ? null : key)}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              value === key ? "border-brand bg-brand text-white" : "border-black/10 bg-white"
            }`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input
        className="w-full rounded-2xl border border-black/10 bg-cream px-4 py-3 outline-none focus:border-brand focus:bg-white"
        {...props}
      />
    </label>
  );
}
