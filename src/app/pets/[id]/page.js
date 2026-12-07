import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Cake, Weight, Venus, Mars, ShieldCheck, NotebookPen, Stethoscope, Utensils } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SPECIES, petAge, formatWeight } from "@/lib/pets";
import BackHeader from "@/components/BackHeader";
import PetPhoto from "@/components/PetPhoto";

export default async function PetDetailsPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: pet } = await supabase.from("pets").select("*").eq("id", id).single();
  if (!pet) notFound();

  const species = SPECIES[pet.species];
  const age = petAge(pet.birth_date);
  const weight = formatWeight(pet.weight_kg, pet.species);

  // Little "chips" like in the design — only show what we know
  const chips = [
    { icon: <span>{species.emoji}</span>, text: species.label },
    pet.sex === "male" && { icon: <Mars size={14} />, text: "Male" },
    pet.sex === "female" && { icon: <Venus size={14} />, text: "Female" },
    age && { icon: <Cake size={14} />, text: age },
    weight && { icon: <Weight size={14} />, text: weight },
    pet.is_neutered && { icon: <ShieldCheck size={14} />, text: "Neutered" },
  ].filter(Boolean);

  return (
    <main className="-mx-5 -mt-6">
      {/* Coloured top with the photo */}
      <div className={`${species.bg} px-5 pt-6`}>
        <BackHeader
          title="Details"
          right={
            <Link
              href={`/pets/${pet.id}/edit`}
              className="grid h-11 w-11 place-items-center rounded-full bg-white"
              aria-label="Edit"
            >
              <Pencil size={18} />
            </Link>
          }
        />
        <PetPhoto pet={pet} className="mx-auto h-64 w-full rounded-t-[2rem]" emojiSize="text-[9rem]" />
      </div>

      {/* White card */}
      <section className="-mt-8 space-y-6 rounded-t-[2rem] bg-cream px-5 pt-6">
        <div>
          <h2 className="text-3xl font-semibold">{pet.name}</h2>
          <p className="text-muted">{pet.breed || species.label}</p>
        </div>

        <div className="rounded-[1.5rem] bg-white p-5">
          <p className="mb-3 text-sm font-medium">Pet details</p>
          <div className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <span
                key={c.text}
                className="flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1.5 text-sm"
              >
                {c.icon} {c.text}
              </span>
            ))}
          </div>
        </div>

        {pet.notes && (
          <div>
            <h3 className="mb-1 font-medium">Notes</h3>
            <p className="text-sm leading-relaxed text-ink/70">{pet.notes}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Link
            href={`/log?pet=${pet.id}`}
            className="flex items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-medium"
          >
            <NotebookPen size={16} /> Health log
          </Link>
          <Link
            href={`/vet?pet=${pet.id}`}
            className="flex items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-medium"
          >
            <Stethoscope size={16} /> Book vet
          </Link>
        </div>
          
                <Link
          href={`/food?pet=${pet.id}`}
          className="flex items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-medium"
        >
          <Utensils size={16} /> Can {pet.name} eat this?
        </Link>

        <Link
          href={`/chat?pet=${pet.id}`}
          className="block w-full rounded-full bg-brand py-4 text-center font-medium text-white transition hover:bg-brand-dark"
        >
          Ask Paaltu about {pet.name}
        </Link>
      </section>
    </main>
  );
}