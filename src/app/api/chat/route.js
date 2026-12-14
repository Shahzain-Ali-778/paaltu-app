// POST /api/chat   body: { message, petId?, conversationId? }
// Runs on the SERVER: safety rules → care cards → OpenAI. Saves everything.
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { answerChat } from "@/lib/chat";
import { isRateLimited } from "@/lib/rateLimit";

export async function POST(request) {
  const supabase = await createClient();

  // 1) Must be logged in
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) {
    return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  }

  // 2) Check the input
  const body = await request.json();
  const message = String(body.message ?? "").trim().slice(0, 1000);
  if (!message) {
    return NextResponse.json({ error: "Type a message first." }, { status: 400 });
  }

  // Max 20 questions per 10 minutes per user
  if (await isRateLimited(supabase, { table: "messages", minutes: 10, max: 20, match: { role: "user" } })) {
    return NextResponse.json(
      { error: "You're sending messages very fast. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let conversationId = body.conversationId ?? null;
  let petId = body.petId ?? null;

  // 3) Existing chat? Load it (RLS = only YOUR chats). New chat? Create it.
  if (conversationId) {
    const { data: convo } = await supabase
      .from("conversations")
      .select("id, pet_id")
      .eq("id", conversationId)
      .single();
    if (!convo) return NextResponse.json({ error: "Chat not found." }, { status: 404 });
    petId = convo.pet_id;
  } else {
    const { data: convo, error } = await supabase
      .from("conversations")
      .insert({ pet_id: petId, title: message.slice(0, 60) })
      .select("id")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    conversationId = convo.id;
  }

  // 4) Load the pet (if any) and the last few messages for context
  const { data: pet } = petId
    ? await supabase.from("pets").select("*").eq("id", petId).single()
    : { data: null };

  const { data: recent } = await supabase
    .from("messages")
    .select("role, content")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .limit(10);
  const history = (recent ?? []).reverse();

  // The pet's health log from the last 14 days (so Paaltu can spot patterns)
  let recentLogs = [];
  if (pet) {
    const since = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
    const { data: logs } = await supabase
      .from("health_logs")
      .select("log_date, entry_type, appetite, mood, symptoms, weight_kg, notes")
      .eq("pet_id", pet.id)
      .gte("log_date", since)
      .order("log_date", { ascending: false })
      .limit(20);
    recentLogs = logs ?? [];
  }

  // 5) Save the user's message
  await supabase.from("messages").insert({
    conversation_id: conversationId,
    role: "user",
    content: message,
  });

  // 6) Get Paaltu's answer (safety rules first, then AI)
  let answer;
  try {
    answer = await answerChat({ question: message, pet, history, recentLogs });
  } catch (error) {
    console.error("OpenAI error:", error.message);
    return NextResponse.json(
      { error: "Paaltu couldn't answer right now. Please try again in a minute.", conversationId },
      { status: 503 }
    );
  }

  // 7) Save Paaltu's answer and send it back
  const { data: saved } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      role: "assistant",
      content: answer.content,
      safety_flag: answer.safetyFlag,
      sources: answer.sources.length ? answer.sources : null,
    })
    .select("id, role, content, safety_flag, sources, created_at")
    .single();

  return NextResponse.json({ conversationId, message: saved });
}
