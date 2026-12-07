import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import BackHeader from "@/components/BackHeader";
import FoodChecker from "@/components/FoodChecker";
import { VERDICT_STYLE } from "@/lib/verdicts";

export const metadata = { title: "Food checker — Paaltu" };

export default async function FoodPage({ searchParams }) {
  const { pet: petFromLink } = await searchParams;
  const supabase = await createClient();

  const { data: pets } = await supabase
    .from("pets")
    .select("id, name, species")
    .order("created_at");

  const { data: recent } = await supabase
    .from("food_checks")
    .select("id, food, verdict, created_at, pets(name)")
    .order("created_at", { ascending: false })
    .limit(8);

  return (
    <main>
      <BackHeader title="Food checker" />

      <h2 className="mb-1 text-2xl font-semibold">Is it safe to feed?</h2>
      <p className="mb-5 text-muted">Type any food, in English or Roman Urdu.</p>

      {pets?.length ? (
        <FoodChecker pets={pets} initialPetId={petFromLink} />
      ) : (
        <div className="rounded-[1.75rem] bg-white p-6 text-center">
          <p className="mb-4">Add a pet first, so Paaltu can check food for them.</p>
          <Link href="/pets/new" className="inline-block rounded-full bg-brand px-6 py-3 font-medium text-white">
            Add a pet
          </Link>
        </div>
      )}

      {recent?.length > 0 && (
        <section className="mt-8">
          <h3 className="mb-3 font-medium">Recent checks</h3>
          <ul className="space-y-2">
            {recent.map((c) => {
              const s = VERDICT_STYLE[c.verdict];
              return (
                <li key={c.id} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm">
                  <span>
                    {c.food} <span className="text-muted">· {c.pets?.name ?? "deleted pet"}</span>
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${s.bg} ${s.text}`}>
                    {s.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <p className="mt-8 text-center text-xs text-muted">
        Paaltu gives general guidance, not a diagnosis. When in doubt, ask a vet.
      </p>
    </main>
  );
}