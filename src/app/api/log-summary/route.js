// POST /api/log-summary   body: { petId }
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { summariseLog } from "@/lib/logSummary";

export async function POST(request) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return NextResponse.json({ error: "Please log in again." }, { status: 401 });

  const { petId } = await request.json();
  const { data: pet } = await supabase.from("pets").select("*").eq("id", petId).single();
  if (!pet) return NextResponse.json({ error: "Pet not found." }, { status: 404 });

  // Last 30 days of entries
  const since = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const { data: entries } = await supabase
    .from("health_logs")
    .select("log_date, entry_type, appetite, mood, symptoms, weight_kg, notes")
    .eq("pet_id", pet.id)
    .gte("log_date", since)
    .order("log_date", { ascending: false })
    .limit(60);

  if (!entries || entries.length < 2) {
    return NextResponse.json({
      summary: `Add at least 2 entries for ${pet.name} first, and the AI will spot patterns for you.`,
    });
  }

  try {
    const summary = await summariseLog({ pet, entries });
    return NextResponse.json({ summary });
  } catch (error) {
    console.error("OpenAI error:", error.message);
    return NextResponse.json({ error: "The AI summary isn't available right now. Try again in a minute." }, { status: 503 });
  }
}
