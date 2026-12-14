"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SPECIES } from "@/lib/pets";
import { openDays, slotsForDay, formatTime, formatDateTime, isPast } from "@/lib/appointments";

export default function BookingForm({ pets, vets, initialPetId }) {
  const router = useRouter();
  const days = openDays(7);

  const [petId, setPetId] = useState(initialPetId ?? pets[0]?.id);
  const pet = pets.find((p) => p.id === petId);
  // Only vets who treat this pet's species
  const matchingVets = vets.filter((v) => !pet || v.species.includes(pet.species));

  const [chosenVetId, setVetId] = useState(matchingVets[0]?.id);
  // If the chosen vet doesn't treat this pet's species, use the first one who does
  const vetId = matchingVets.some((v) => v.id === chosenVetId) ? chosenVetId : matchingVets[0]?.id;
  const [date, setDate] = useState(days[0]?.date);
  const [slot, setSlot] = useState(null);
  const [booked, setBooked] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(null);

  // Load taken slots whenever the vet or day changes
  useEffect(() => {
    if (!vetId || !date) return;
    let cancelled = false;
    async function load() {
      setLoadingSlots(true);
      setSlot(null);
      const supabase = createClient();
      const { data } = await supabase.rpc("booked_slots", {
        p_vet_id: vetId,
        p_from: `${date}T00:00:00+05:00`,
        p_to: `${date}T23:59:59+05:00`,
      });
      if (!cancelled) {
        setBooked((data ?? []).map((t) => new Date(t).getTime()));
        setLoadingSlots(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [vetId, date]);

  async function book() {
    if (!petId || !vetId || !slot) return;
    setSaving(true);
    setError(null);
    const supabase = createClient();
    const { data: booking, error: bookError } = await supabase
      .from("appointments")
      .insert({ pet_id: petId, vet_id: vetId, starts_at: slot, reason: reason.trim() || null })
      .select("id")
      .single();
    setSaving(false);

    if (bookError) {
      // 23505 = our "no double booking" rule from Phase 2
      setError(bookError.code === "23505" ? "Sorry, someone just booked that slot. Please pick another." : bookError.message);
      setBooked((b) => [...b, new Date(slot).getTime()]);
      setSlot(null);
      return;
    }

    // Paaltu AI prepares a case summary for the vet in the background
    fetch("/api/case-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "appointment", id: booking.id }),
    }).then(() => router.refresh()).catch(() => {});

    const vet = vets.find((v) => v.id === vetId);
    setDone(`${pet.name} is booked with ${vet.name} on ${formatDateTime(slot)}.`);
    setSlot(null);
    setReason("");
    router.refresh(); // update "My appointments"
  }

  if (!pets.length) return null;

  return (
    <div className="space-y-5 rounded-[1.75rem] bg-white p-5">
      <p className="font-medium">Book an appointment</p>

      {/* 1. Pet */}
      <Step n="1" label="Which pet?">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {pets.map((p) => (
            <button
              key={p.id}
              onClick={() => { setPetId(p.id); setDone(null); }}
              className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-medium ${
                p.id === petId ? "bg-ink text-white" : "bg-cream text-ink"
              }`}
            >
              {SPECIES[p.species].emoji} {p.name}
            </button>
          ))}
        </div>
      </Step>

      {/* 2. Vet */}
      <Step n="2" label="Choose a vet">
        <div className="space-y-2">
          {matchingVets.map((v) => (
            <button
              key={v.id}
              onClick={() => { setVetId(v.id); setDone(null); }}
              className={`w-full rounded-2xl border-2 p-4 text-left transition ${
                v.id === vetId ? "border-brand bg-brand/5" : "border-transparent bg-cream"
              }`}
            >
              <p className="font-medium">{v.name}</p>
              <p className="text-sm text-muted">{v.specialty}</p>
              {v.bio && <p className="mt-1 text-xs text-ink/60">{v.bio}</p>}
            </button>
          ))}
          {!matchingVets.length && <p className="text-sm text-muted">No vet for this type of pet yet.</p>}
        </div>
      </Step>

      {/* 3. Day */}
      <Step n="3" label="Pick a day">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {days.map((d) => (
            <button
              key={d.date}
              onClick={() => { setDate(d.date); setDone(null); }}
              className={`shrink-0 rounded-2xl px-4 py-3 text-sm font-medium ${
                d.date === date ? "bg-ink text-white" : "bg-cream text-ink"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-muted">Clinic open Mon–Sat, 10 am – 6 pm (closed Sunday)</p>
      </Step>

      {/* 4. Time */}
      <Step n="4" label="Pick a time">
        {loadingSlots ? (
          <p className="text-sm text-muted">Checking free slots…</p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {slotsForDay(date).map((s) => {
              const t = new Date(s).getTime();
              const taken = booked.includes(t);
              const past = isPast(s);
              return (
                <button
                  key={s}
                  disabled={taken || past}
                  onClick={() => { setSlot(s); setDone(null); }}
                  className={`rounded-xl py-2.5 text-xs font-medium ${
                    s === slot
                      ? "bg-brand text-white"
                      : taken || past
                      ? "bg-cream text-black/25 line-through"
                      : "bg-cream text-ink"
                  }`}
                >
                  {formatTime(s)}
                </button>
              );
            })}
          </div>
        )}
      </Step>

      {/* 5. Reason */}
      <Step n="5" label="Reason (optional)">
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={200}
          placeholder="e.g. Vaccination, not eating, check-up"
          className="w-full rounded-2xl border border-black/10 bg-cream px-4 py-3 outline-none focus:border-brand focus:bg-white"
        />
      </Step>

      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {done && <p className="rounded-2xl bg-mint px-4 py-3 text-sm">✅ {done} The clinic will confirm it. Paaltu AI is sending the vet a summary of {pet?.name}&apos;s health.</p>}

      <button
        onClick={book}
        disabled={!slot || saving}
        className="w-full rounded-full bg-brand py-4 font-medium text-white transition hover:bg-brand-dark disabled:opacity-50"
      >
        {saving ? "Booking…" : slot ? `Book ${formatDateTime(slot)}` : "Pick a time"}
      </button>
    </div>
  );
}

function Step({ n, label, children }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">
        <span className="mr-2 inline-grid h-5 w-5 place-items-center rounded-full bg-ink text-[11px] text-white">{n}</span>
        {label}
      </p>
      {children}
    </div>
  );
}
