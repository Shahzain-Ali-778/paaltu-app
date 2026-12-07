import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SPECIES } from "@/lib/pets";
import { formatDateTime } from "@/lib/appointments";
import BackHeader from "@/components/BackHeader";
import StartLiveChat from "@/components/StartLiveChat";
import RealtimeRefresh from "@/components/RealtimeRefresh";

export const metadata = { title: "Live vet chat — Paaltu" };

export default async function LivePage() {
  const supabase = await createClient();
  const { data: myVetId } = await supabase.rpc("my_vet_id");

  // ---------- VET VIEW: waiting chats + my chats ----------
  if (myVetId) {
    const { data: threads } = await supabase
      .from("expert_threads")
      .select("id, topic, status, vet_id, created_at, pets(name, species)")
      .order("created_at", { ascending: false })
      .limit(50);

    const waiting = (threads ?? []).filter((t) => !t.vet_id && t.status === "open");
    const mine = (threads ?? []).filter((t) => t.vet_id === myVetId);

    return (
      <main className="space-y-6">
        {/* New chats appear here instantly */}
        <RealtimeRefresh table="expert_threads" channelName="vet-queue" />
        <BackHeader title="Live chats" href="/vet" />

        <ThreadList title={`Waiting for a vet (${waiting.length})`} threads={waiting} empty="No one is waiting right now." />
        <ThreadList title="My chats" threads={mine} empty="You haven't picked up any chats yet." />
      </main>
    );
  }

  // ---------- OWNER VIEW: start a chat + my chats ----------
  const [{ data: pets }, { data: threads }] = await Promise.all([
    supabase.from("pets").select("id, name, species").order("created_at"),
    supabase
      .from("expert_threads")
      .select("id, topic, status, vet_id, created_at, pets(name, species), vets(name)")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  return (
    <main className="space-y-6">
      <RealtimeRefresh table="expert_threads" channelName="owner-threads" />
      <BackHeader title="Live vet chat" href="/vet" />
      <StartLiveChat pets={pets ?? []} />
      <ThreadList title="My chats" threads={threads ?? []} empty="No chats yet." />
      <p className="text-center text-xs text-muted">
        For emergencies, call the clinic or go straight to a vet. Don&apos;t wait for a chat reply.
      </p>
    </main>
  );
}

function ThreadList({ title, threads, empty }) {
  return (
    <section>
      <h3 className="mb-3 text-lg font-medium">{title}</h3>
      {threads.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-sm text-muted">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {threads.map((t) => (
            <li key={t.id}>
              <Link href={`/live/${t.id}`} className="flex items-center gap-3 rounded-2xl bg-white p-4">
                <span className="text-2xl">{t.pets ? SPECIES[t.pets.species]?.emoji : "💬"}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{t.topic}</span>
                  <span className="block text-xs text-muted">
                    {t.pets?.name && `${t.pets.name} · `}
                    {t.status === "closed" ? "Closed" : t.vet_id ? `With ${t.vets?.name ?? "a vet"}` : "Waiting for a vet"}
                    {" · "}
                    {formatDateTime(t.created_at)}
                  </span>
                </span>
                <ChevronRight size={18} className="text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
