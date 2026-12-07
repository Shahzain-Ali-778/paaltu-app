import Link from "next/link";
import { Bell, MapPin, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SPECIES, petAge } from "@/lib/pets";
import PetPhoto from "@/components/PetPhoto";

export default async function Home({ searchParams }) {
  const { species: filter } = await searchParams; // e.g. /?species=cat

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  // Get the user's name/city and their pets (RLS = only YOUR pets come back)
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, city")
    .eq("id", userId)
    .single();

  let petsQuery = supabase.from("pets").select("*").order("created_at");
  if (SPECIES[filter]) petsQuery = petsQuery.eq("species", filter);
  const { data: pets } = await petsQuery;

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
        <h2 className="max-w-[60%] text-2xl font-medium leading-tight">Is milk safe for kittens?</h2>
                <p className="mt-1 max-w-[60%] text-sm text-ink/70">Check before you feed.</p>
        <Link
          href="/food"
          className="mt-4 inline-block rounded-full bg-ink px-6 py-3 text-sm font-medium text-white"
        >
          Check a food
        </Link>
        <span className="absolute -bottom-2 right-3 text-[7rem] leading-none" aria-hidden>
          🐈
        </span>
      </section>

      {/* Category pills — they're links, so the filter is in the address bar */}
      <section>
        <h3 className="mb-3 text-lg font-medium">My pets</h3>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Pill href="/" active={!SPECIES[filter]}>All</Pill>
          {Object.entries(SPECIES).map(([key, s]) => (
            <Pill key={key} href={`/?species=${key}`} active={filter === key}>
              {s.plural}
            </Pill>
          ))}
        </div>
      </section>

      {/* Pet cards */}
      <section className="grid grid-cols-2 gap-4">
        {pets?.map((pet) => (
          <Link key={pet.id} href={`/pets/${pet.id}`} className="overflow-hidden rounded-[1.5rem] bg-white">
            <PetPhoto pet={pet} className="h-32" />
            <div className="p-4">
              <h4 className="font-medium">{pet.name}</h4>
              <p className="truncate text-sm text-muted">{pet.breed || SPECIES[pet.species].label}</p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                <span className="rounded-full border border-black/10 px-2.5 py-1">
                  {SPECIES[pet.species].label}
                </span>
                {petAge(pet.birth_date) && (
                  <span className="rounded-full border border-black/10 px-2.5 py-1">
                    {petAge(pet.birth_date)}
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}

        {/* Add pet card */}
        <Link
          href="/pets/new"
          className="flex min-h-56 flex-col items-center justify-center gap-2 rounded-[1.5rem] border-2 border-dashed border-black/10 text-muted"
        >
          <span className="grid h-12 w-12 place-items-center rounded-full bg-brand text-white">
            <Plus />
          </span>
          {pets?.length ? "Add a pet" : "Add your first pet"}
        </Link>
      </section>
    </main>
  );
}

function Pill({ href, active, children }) {
  return (
    <Link
      href={href}
      className={`shrink-0 rounded-full px-6 py-3 text-sm font-medium ${
        active ? "bg-ink text-white" : "bg-white text-ink"
      }`}
    >
      {children}
    </Link>
  );
}