import BackHeader from "@/components/BackHeader";
import PetForm from "@/components/PetForm";

export const metadata = { title: "Add a pet — Paaltu" };

export default function NewPetPage() {
  return (
    <main>
      <BackHeader title="Add a pet" />
      <PetForm />
    </main>
  );
}