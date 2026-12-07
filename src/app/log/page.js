import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SPECIES } from "@/lib/pets";
import LogForm from "@/components/LogForm";
import LogTimeline from "@/components/LogTimeline";
import WeightChart from "@/components/WeightChart";
import LogSummary from "@/components/LogSummary";

export const metadata = { title: "Health log — Paaltu" };

export default async function LogPage({ searchParams }) {
  const { pet: petFromLink } = await searchParams;
  const supabase = await createClient();

  const { data: pets } = await supabase
    .from("pets")
    .select("id, name, species")
    .order("created_at");

  if (!pets?.length) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center text-center">
        <p className="mb-4 text-lg">Add a pet first to start their health log.</p>
        <Link href="/pets/new" className="rounded-full bg-brand px-6 py-3 font-medium text-white">Add a pet</Link>
      </main>
    );
  }

  const pet = pets.find((p) => p.id === petFromLink) ?? pets[0];

  // RLS = you only ever get YOUR pet's entries
  const { data: entries } = await supabase
    .from("health_logs")
    .select("*")
    .eq("pet_id", pet.id)
    .order("log_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Health &amp; behaviour log</h1>
        <p className="text-muted">Small daily notes help you and your vet spot problems early.</p>
      </header>

      {/* Pet picker — links, so the pet is in the address bar */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {pets.map((p) => (
          <Link
            key={p.id}
            href={`/log?pet=${p.id}`}
            className={`shrink-0 rounded-full px-5 py-3 text-sm font-medium ${
              p.id === pet.id ? "bg-ink text-white" : "bg-white text-ink"
            }`}
          >
            {SPECIES[p.species].emoji} {p.name}
          </Link>
        ))}
      </div>

      <LogForm key={pet.id} pet={pet} />
      <LogSummary key={`s-${pet.id}`} pet={pet} />
      <WeightChart entries={entries ?? []} species={pet.species} />

      <section>
        <h3 className="mb-3 text-lg font-medium">Timeline</h3>
        <LogTimeline entries={entries ?? []} species={pet.species} />
      </section>
    </main>
  );
}
