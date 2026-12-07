"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Buttons that change an appointment's status.
// Owners get "Cancel"; vets get "Confirm", "Mark completed" and "Cancel".
// RLS in the database decides who is really allowed to do what.
export default function AppointmentActions({ id, status, isVet }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function setStatus(newStatus) {
    if (newStatus === "cancelled" && !window.confirm("Cancel this appointment?")) return;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from("appointments").update({ status: newStatus }).eq("id", id);
    setBusy(false);
    if (error) alert(error.message);
    else router.refresh();
  }

  if (status === "cancelled" || status === "completed") return null;

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {isVet && status === "pending" && (
        <Btn onClick={() => setStatus("confirmed")} disabled={busy} className="bg-ink text-white">Confirm</Btn>
      )}
      {isVet && status === "confirmed" && (
        <Btn onClick={() => setStatus("completed")} disabled={busy} className="bg-ink text-white">Mark completed</Btn>
      )}
      <Btn onClick={() => setStatus("cancelled")} disabled={busy} className="border border-black/10 text-red-600">Cancel</Btn>
    </div>
  );
}

function Btn({ className, ...props }) {
  return <button className={`rounded-full px-4 py-2 text-sm font-medium disabled:opacity-50 ${className}`} {...props} />;
}
