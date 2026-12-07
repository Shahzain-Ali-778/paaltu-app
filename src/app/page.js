import Link from "next/link";
import { Bell, MapPin, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
// Sample pets — in Phase 4 these will come from your Supabase database
const samplePets = [
  { name: "Billo", species: "Cat", breed: "Persian", age: "2 years", emoji: "🐱", bg: "bg-lavender" },
  { name: "Sheru", species: "Dog", breed: "Desi", age: "4 years", emoji: "🐶", bg: "bg-peach" },
  { name: "Mithu", species: "Parrot", breed: "Ringneck", age: "1 year", emoji: "🦜", bg: "bg-mint" },
];

const categories = ["All", "Cats", "Dogs", "Parrots"];

export default async function Home() {
  // Get the logged-in user's name and city
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, city")
    .eq("id", data?.claims?.sub)
    .single();

  const firstName = profile?.full_name?.split(" ")[0];
  return (
    <main className="space-y-7">
      {/* Top bar */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-full bg-white">
            <MapPin size={20} />
          </div>
          <div>
                        <p className="font-medium">
              Assalam-o-Alaikum{firstName ? `, ${firstName}` : ""} 👋
            </p>
            <p className="text-sm text-muted">{profile?.city || "Pakistan"}</p>
          </div>
        </div>
        <button className="grid h-11 w-11 place-items-center rounded-full bg-white" aria-label="Notifications">
          <Bell size={20} />
        </button>
      </header>

      {/* Pink banner */}
      <section className="relative overflow-hidden rounded-[1.75rem] bg-blush p-6">
        <h2 className="max-w-[60%] text-2xl font-medium leading-tight">
          Is milk safe for kittens?
        </h2>
        <p className="mt-1 max-w-[60%] text-sm text-ink/70">Ask Paaltu before you feed.</p>
        <Link
          href="/chat"
          className="mt-4 inline-block rounded-full bg-ink px-6 py-3 text-sm font-medium text-white"
        >
          Ask now
        </Link>
        <span className="absolute -bottom-2 right-3 text-[7rem] leading-none" aria-hidden>
          🐈
        </span>
      </section>

      {/* Category pills */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-medium">My pets</h3>
          <button className="text-sm text-muted">See all</button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((c, i) => (
            <button
              key={c}
              className={`rounded-full px-6 py-3 text-sm font-medium ${
                i === 0 ? "bg-ink text-white" : "bg-white text-ink"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {/* Pet cards */}
      <section className="grid grid-cols-2 gap-4">
        {samplePets.map((pet) => (
          <article key={pet.name} className="overflow-hidden rounded-[1.5rem] bg-white">
            <div className={`grid h-32 place-items-center text-6xl ${pet.bg}`}>{pet.emoji}</div>
            <div className="p-4">
              <h4 className="font-medium">{pet.name}</h4>
              <p className="text-sm text-muted">{pet.breed}</p>
              <div className="mt-2 flex gap-2 text-xs">
                <span className="rounded-full border border-black/10 px-3 py-1">{pet.species}</span>
                <span className="rounded-full border border-black/10 px-3 py-1">{pet.age}</span>
              </div>
            </div>
          </article>
        ))}

        {/* Add pet card */}
        <button className="flex min-h-56 flex-col items-center justify-center gap-2 rounded-[1.5rem] border-2 border-dashed border-black/10 text-muted">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-brand text-white">
            <Plus />
          </span>
          Add a pet
        </button>
      </section>
    </main>
  );
}