// POST /api/food-check   body: { petId, food }
// Runs on the SERVER, so the OpenAI key stays secret.
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkFood } from "@/lib/foodCheck";
import { isRateLimited } from "@/lib/rateLimit";

export async function POST(request) {
  const supabase = await createClient();

  // 1) Must be logged in
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) {
    return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  }

  // 2) Read and check the input
  const { petId, food } = await request.json();
  const cleanFood = String(food ?? "").trim().slice(0, 200);
  if (!petId || !cleanFood) {
    return NextResponse.json({ error: "Choose a pet and type a food." }, { status: 400 });
  }

  // Max 30 food checks per 10 minutes per user
  if (await isRateLimited(supabase, { table: "food_checks", minutes: 10, max: 30 })) {
    return NextResponse.json({ error: "Too many checks. Please wait a few minutes." }, { status: 429 });
  }

  // 3) Load the pet — RLS guarantees it's the user's own pet
  const { data: pet } = await supabase.from("pets").select("*").eq("id", petId).single();
  if (!pet) {
    return NextResponse.json({ error: "Pet not found." }, { status: 404 });
  }

  // 4) Safety rules first, then AI
  try {
    const result = await checkFood({ food: cleanFood, pet });

    // 5) Save the result (great for your evaluation later)
    if (!result.notFood) {
      await supabase.from("food_checks").insert({
        pet_id: pet.id,
        food: cleanFood,
        verdict: result.verdict,
        reason: result.reason,
        decided_by: result.decidedBy,
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
