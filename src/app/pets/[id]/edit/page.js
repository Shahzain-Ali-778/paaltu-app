import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BackHeader from "@/components/BackHeader";
import PetForm from "@/components/PetForm";
import DeletePetButton from "@/components/DeletePetButton";

export default async function EditPetPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  // RLS means you can only load YOUR pets — anyone else's id returns nothing
  const { data: pet } = await supabase.from("pets").select("*").eq("id", id).single();
  if (!pet) notFound();

  return (
    <main>
      <BackHeader title={`Edit ${pet.name}`} href={`/pets/${pet.id}`} />
      <PetForm pet={pet} />
      <div className="mt-2">
        <DeletePetButton pet={pet} />
      </div>
    </main>
  );
}