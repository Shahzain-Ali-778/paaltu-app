"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function DeleteLogButton({ id }) {
  const router = useRouter();

  async function onDelete() {
    if (!window.confirm("Delete this entry?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("health_logs").delete().eq("id", id);
    if (error) alert(error.message);
    else router.refresh();
  }

  return (
    <button onClick={onDelete} className="text-muted hover:text-red-600" aria-label="Delete entry">
      <X size={16} />
    </button>
  );
}
