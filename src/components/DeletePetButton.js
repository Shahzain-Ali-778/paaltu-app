"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function DeletePetButton({ pet }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function onDelete() {
    if (!window.confirm(`Delete ${pet.name}? Their health log and chats about them will be removed too.`)) return;
    setDeleting(true);
    const supabase = createClient();

    if (pet.photo_path) await supabase.storage.from("pet-photos").remove([pet.photo_path]);
    const { error } = await supabase.from("pets").delete().eq("id", pet.id);

    if (error) {
      alert(error.message);
      setDeleting(false);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <button
      onClick={onDelete}
      disabled={deleting}
      className="flex w-full items-center justify-center gap-2 py-3 text-sm font-medium text-red-600 disabled:opacity-60"
    >
      <Trash2 size={16} /> {deleting ? "Deleting…" : `Delete ${pet.name}`}
    </button>
  );
}