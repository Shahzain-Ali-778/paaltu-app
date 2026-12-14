import Link from "next/link";
import { SPECIES, petAge, formatWeight } from "@/lib/pets";
import { STATUS, formatDateTime, isUpcoming } from "@/lib/appointments";
import { describeEntry } from "@/lib/healthLog";
import AppointmentActions from "@/components/AppointmentActions";
import CaseSummary from "@/components/CaseSummary";

// What a VET sees on the Vet tab: their bookings, each pet's details and recent health log
export default function VetDashboard({ vet, appointments, logsByPet }) {
  const upcoming = appointments.filter((a) => isUpcoming(a.starts_at, 60) && a.status !== "cancelled");
  const pending = upcoming.filter((a) => a.status === "pending").length;

  return (
    <main className="space-y-6">
      <header className="rounded-[1.75rem] bg-mint p-6">
        <p className="text-sm text-ink/60">Vet dashboard</p>
        <h1 className="text-2xl font-semibold">{vet.name}</h1>
        <p className="text-ink/70">{vet.specialty}</p>
        <p className="mt-3 text-sm">
          <b>{upcoming.length}</b> upcoming · <b>{pending}</b> waiting for you to confirm
        </p>
      </header>

      <Link href="/live" className="flex items-center justify-between rounded-[1.75rem] bg-lavender p-5">
        <span>
          <span className="block font-medium">💬 Live chats</span>
          <span className="block text-sm text-ink/70">Owners waiting for advice</span>
        </span>
        <span className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white">Open</span>
      </Link>

      {appointments.length === 0 && (
        <div className="rounded-[1.75rem] bg-white p-6 text-center text-muted">No bookings yet.</div>
      )}

      <ul className="space-y-3">
        {appointments.map((a) => {
          const pet = a.pets;
          const logs = pet ? logsByPet[pet.id] ?? [] : [];
          return (
            <li key={a.id} className="rounded-[1.5rem] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{formatDateTime(a.starts_at)}</p>
                  <p className="text-sm text-muted">Owner: {a.profiles?.full_name ?? "Pet owner"}</p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${STATUS[a.status].style}`}>
                  {STATUS[a.status].label}
                </span>
              </div>

              {pet && (
                <div className="mt-3 rounded-2xl bg-cream p-3 text-sm">
                  <p className="font-medium">
                    {SPECIES[pet.species]?.emoji} {pet.name}
                    <span className="font-normal text-muted">
                      {" "}· {pet.breed || SPECIES[pet.species]?.label}
                      {petAge(pet.birth_date) && ` · ${petAge(pet.birth_date)}`}
                      {pet.weight_kg && ` · ${formatWeight(pet.weight_kg, pet.species)}`}
                    </span>
                  </p>
                  {pet.notes && <p className="mt-1 text-ink/70">Notes: {pet.notes}</p>}
                  {a.reason && <p className="mt-1"><b>Reason:</b> {a.reason}</p>}
                  {logs.length > 0 && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-xs font-medium text-brand">
                        Recent health log ({logs.length})
                      </summary>
                      <ul className="mt-2 space-y-1 text-xs text-ink/70">
                        {logs.map((l, i) => <li key={i}>• {describeEntry(l)}</li>)}
                      </ul>
                    </details>
                  )}
                </div>
              )}

              {pet && (
                <div className="mt-3">
                  <CaseSummary
                    kind="appointment"
                    id={a.id}
                    summary={a.ai_summary}
                    petName={pet.name}
                    forVet
                    canRefresh={a.status !== "cancelled" && a.status !== "completed"}
                  />
                </div>
              )}

              <AppointmentActions id={a.id} status={a.status} isVet />
            </li>
          );
        })}
      </ul>
    </main>
  );
}
