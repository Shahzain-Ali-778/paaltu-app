import Link from "next/link";
import { Phone, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SPECIES } from "@/lib/pets";
import { STATUS, formatDateTime, isUpcoming } from "@/lib/appointments";
import BookingForm from "@/components/BookingForm";
import AppointmentActions from "@/components/AppointmentActions";
import VetDashboard from "@/components/VetDashboard";
import CaseSummary from "@/components/CaseSummary";

export const metadata = { title: "Vet — Paaltu" };

export default async function VetPage({ searchParams }) {
  const { pet: petFromLink } = await searchParams;
  const supabase = await createClient();

  // Is the logged-in user a vet? (helper function from Phase 2)
  const { data: myVetId } = await supabase.rpc("my_vet_id");

  // ---------- VET VIEW ----------
  if (myVetId) {
    const { data: vet } = await supabase.from("vets").select("*").eq("id", myVetId).single();
    const { data: appointments } = await supabase
      .from("appointments")
      .select("id, starts_at, reason, status, ai_summary, pets(id, name, species, breed, birth_date, weight_kg, notes), profiles(full_name)")
      .eq("vet_id", myVetId)
      .order("starts_at");

    // RLS lets vets read health logs ONLY for pets booked with them
    const petIds = [...new Set((appointments ?? []).map((a) => a.pets?.id).filter(Boolean))];
    const logsByPet = {};
    if (petIds.length) {
      const { data: logs } = await supabase
        .from("health_logs")
        .select("pet_id, log_date, entry_type, appetite, mood, symptoms, weight_kg, notes")
        .in("pet_id", petIds)
        .order("log_date", { ascending: false })
        .limit(100);
      for (const l of logs ?? []) (logsByPet[l.pet_id] ??= []).length < 5 && logsByPet[l.pet_id].push(l);
    }

    return <VetDashboard vet={vet} appointments={appointments ?? []} logsByPet={logsByPet} />;
  }

  // ---------- OWNER VIEW ----------
  const [{ data: pets }, { data: vets }, { data: clinic }, { data: appointments }] = await Promise.all([
    supabase.from("pets").select("id, name, species").order("created_at"),
    supabase.from("vets").select("id, name, specialty, species, bio").order("name"),
    supabase.from("clinics").select("*").limit(1).maybeSingle(),
    supabase
      .from("appointments")
      .select("id, starts_at, reason, status, ai_summary, pets(name, species), vets(name)")
      .order("starts_at", { ascending: false }),
  ]);

  const upcoming = (appointments ?? []).filter((a) => isUpcoming(a.starts_at) && a.status !== "cancelled").reverse();
  const past = (appointments ?? []).filter((a) => !upcoming.includes(a));

  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Book a vet</h1>
        <p className="text-muted">Our partner clinic, right from the app.</p>
      </header>

      {clinic && (
        <div className="rounded-[1.75rem] bg-peach p-5">
          <p className="font-medium">{clinic.name}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/70"><MapPin size={14} /> {clinic.address}</p>
          <a href={`tel:${clinic.phone}`} className="mt-3 flex items-center justify-center gap-2 rounded-full bg-ink py-3 text-sm font-medium text-white">
            <Phone size={16} /> Emergency? Call {clinic.phone}
          </a>
          {clinic.is_demo && <p className="mt-2 text-center text-xs text-ink/50">Demo clinic for the Paaltu university project</p>}
        </div>
      )}

      <Link href="/live" className="flex items-center justify-between rounded-[1.75rem] bg-lavender p-5">
        <span>
          <span className="block font-medium">💬 Chat live with a vet</span>
          <span className="block text-sm text-ink/70">Get advice now, without an appointment</span>
        </span>
        <span className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white">Open</span>
      </Link>

      {pets?.length ? (
        <BookingForm pets={pets} vets={vets ?? []} initialPetId={petFromLink} />
      ) : (
        <div className="rounded-[1.75rem] bg-white p-6 text-center">
          <p className="mb-4">Add a pet first to book an appointment.</p>
          <Link href="/pets/new" className="inline-block rounded-full bg-brand px-6 py-3 font-medium text-white">Add a pet</Link>
        </div>
      )}

      {upcoming.length > 0 && <AppointmentList title="Upcoming" items={upcoming} />}
      {past.length > 0 && <AppointmentList title="Past & cancelled" items={past} />}
    </main>
  );
}

function AppointmentList({ title, items }) {
  return (
    <section>
      <h3 className="mb-3 text-lg font-medium">{title}</h3>
      <ul className="space-y-3">
        {items.map((a) => (
          <li key={a.id} className="rounded-[1.5rem] bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium">{formatDateTime(a.starts_at)}</p>
                <p className="text-sm text-muted">
                  {SPECIES[a.pets?.species]?.emoji} {a.pets?.name ?? "Pet"} with {a.vets?.name}
                </p>
                {a.reason && <p className="mt-1 text-sm text-ink/70">{a.reason}</p>}
              </div>
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${STATUS[a.status].style}`}>
                {STATUS[a.status].label}
              </span>
            </div>
            {a.ai_summary && (
              <details className="mt-3">
                <summary className="cursor-pointer text-xs font-medium text-brand">AI summary sent to the vet</summary>
                <div className="mt-2">
                  <CaseSummary kind="appointment" id={a.id} summary={a.ai_summary} petName={a.pets?.name} forVet={false} canRefresh={false} />
                </div>
              </details>
            )}
            {isUpcoming(a.starts_at) && <AppointmentActions id={a.id} status={a.status} />}
          </li>
        ))}
      </ul>
    </section>
  );
}
