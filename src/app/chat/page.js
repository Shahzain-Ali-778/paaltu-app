import { createClient } from "@/lib/supabase/server";
import ChatWindow from "@/components/ChatWindow";

export const metadata = { title: "Ask Paaltu" };

export default async function ChatPage({ searchParams }) {
  const { pet: petFromLink, c: conversationId } = await searchParams;
  const supabase = await createClient();

  const { data: pets } = await supabase
    .from("pets")
    .select("id, name, species")
    .order("created_at");

  // Opening an old chat? Load it and its messages (RLS = only YOUR chats)
  let conversation = null;
  let messages = [];
  if (conversationId) {
    const { data } = await supabase
      .from("conversations")
      .select("id, pet_id, title")
      .eq("id", conversationId)
      .single();
    conversation = data;

    if (conversation) {
      const { data: rows } = await supabase
        .from("messages")
        .select("id, role, content, safety_flag, sources, created_at")
        .eq("conversation_id", conversation.id)
        .order("created_at");
      messages = rows ?? [];
    }
  }

  const { data: recentChats } = await supabase
    .from("conversations")
    .select("id, title, created_at, pets(name, species)")
    .order("created_at", { ascending: false })
    .limit(10);

  return (
    <ChatWindow
      // A new "key" makes React start fresh when you switch chats
      key={conversation?.id ?? `new-${petFromLink ?? ""}`}
      pets={pets ?? []}
      initialPetId={petFromLink}
      conversation={conversation}
      initialMessages={messages}
      recentChats={recentChats ?? []}
    />
  );
}
