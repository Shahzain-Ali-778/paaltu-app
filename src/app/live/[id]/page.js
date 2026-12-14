import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SPECIES, petAge, formatWeight } from "@/lib/pets";
import BackHeader from "@/components/BackHeader";
import LiveChat from "@/components/LiveChat";
import ThreadActions from "@/components/ThreadActions";
import CaseSummary from "@/components/CaseSummary";

export default async function LiveThreadPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: auth } = await supabase.auth.getClaims();
  const { data: myVetId } = await supabase.rpc("my_vet_id");

  // RLS: only the owner, the assigned vet, or (if still waiting) any vet can load this
  const { data: thread } = await supabase
    .from("expert_threads")
    .select("id, topic, status, vet_id, owner_id, ai_summary, pets(name, species, breed, birth_date, weight_kg, notes), vets(name), profiles(full_name)")
    .eq("id", id)
    .single();
  if (!thread) notFound();

  const { data: messages } = await supabase
    .from("expert_messages")
    .select("id, sender_id, content, created_at")
    .eq("thread_id", thread.id)
    .order("created_at");

  const isVet = Boolean(myVetId);
  const isAssignedVet = isVet && thread.vet_id === myVetId;
  const isOwner = thread.owner_id === auth?.claims?.sub;
  // The owner can write any time (even while waiting); a vet only after picking the chat up
  const canSend = thread.status === "open" && (isOwner || isAssignedVet);
  const otherName = isOwner ? thread.vets?.name ?? "Vet" : thread.profiles?.full_name ?? "Pet owner";
  const pet = thread.pets;

  return (
    <main>
      <BackHeader title={isVet ? "Live chat (vet)" : "Live vet chat"} href="/live" />

      {/* Topic + pet info */}
      <div className="mb-4 space-y-3 rounded-[1.5rem] bg-white p-4">
        <p className="font-medium">{thread.topic}</p>
        {pet && (
          <p className="text-sm text-muted">
            {SPECIES[pet.species]?.emoji} {pet.name} · {pet.breed || SPECIES[pet.species]?.label}
            {petAge(pet.birth_date) && ` · ${petAge(pet.birth_date)}`}
            {pet.weight_kg && ` · ${formatWeight(pet.weight_kg, pet.species)}`}
          </p>
        )}
        {isVet && pet?.notes && <p className="text-sm">Owner&apos;s notes: {pet.notes}</p>}

        {thread.status === "closed" ? (
          <p className="rounded-xl bg-black/5 px-3 py-2 text-sm text-muted">This chat is closed.</p>
        ) : thread.vet_id ? (
          <p className="rounded-xl bg-mint px-3 py-2 text-sm">
            {isOwner ? `🩺 ${thread.vets?.name ?? "A vet"} has joined.` : `You're chatting with ${otherName}.`}
          </p>
        ) : (
          <p className="rounded-xl bg-peach px-3 py-2 text-sm">
            {isOwner ? "⏳ Waiting for a vet to join… You can already describe the problem." : "This owner is waiting for a vet."}
          </p>
        )}

        {isVet && (
          <ThreadActions threadId={thread.id} myVetId={myVetId} assignedVetId={thread.vet_id} status={thread.status} />
        )}
      </div>

      {/* Paaltu AI briefing for the vet (made automatically when the chat starts) */}
      {pet && (
        <div className="mb-4">
          <CaseSummary
            kind="thread"
            id={thread.id}
            summary={thread.ai_summary}
            petName={pet.name}
            forVet={isVet}
            auto={thread.status === "open"}
            canRefresh={thread.status === "open" && (isOwner || isAssignedVet)}
          />
        </div>
      )}

      <LiveChat
        thread={thread}
        initialMessages={messages ?? []}
        myUserId={auth?.claims?.sub}
        otherName={otherName}
        canSend={canSend}
      />
    </main>
  );
}
