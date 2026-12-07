"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Vet-only buttons: pick up a waiting chat, or close it when done
export default function ThreadActions({ threadId, myVetId, assignedVetId, status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function update(changes) {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from("expert_threads").update(changes).eq("id", threadId);
    setBusy(false);
    if (error) alert(error.message);
    else router.refresh();
  }

  if (status === "closed") return null;

  if (!assignedVetId) {
    return (
      <button
        onClick={() => update({ vet_id: myVetId })}
        disabled={busy}
        className="w-full rounded-full bg-ink py-3 text-sm font-medium text-white disabled:opacity-50"
      >
        Pick up this chat
      </button>
    );
  }

  if (assignedVetId === myVetId) {
    return (
      <button
        onClick={() => window.confirm("Close this chat?") && update({ status: "closed", vet_id: myVetId })}
        disabled={busy}
        className="w-full rounded-full border border-black/10 bg-white py-3 text-sm font-medium text-red-600 disabled:opacity-50"
      >
        Close chat
      </button>
    );
  }

  return null;
}
