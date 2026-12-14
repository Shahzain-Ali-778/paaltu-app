// Paaltu AI case summary: a short briefing for the vet, made when an owner
// starts a live chat or books an appointment.
import "server-only";
import { getOpenAI, MODEL } from "@/lib/openai";
import { describeEntry } from "@/lib/healthLog";
import { detectEmergency } from "@/lib/safety/emergency";
import { petAge, formatWeight } from "@/lib/pets";

const INSTRUCTIONS = `You are Paaltu AI. You brief a veterinarian in Pakistan before they talk to a pet owner.
You get: the owner's reason for contacting the vet, the pet profile, the pet's health log,
what the owner recently asked Paaltu's AI chatbot, risky foods they checked, and (sometimes)
the live chat so far.

Rules:
- Use ONLY the information given. Never invent symptoms, dates, tests or numbers.
- Owners often write in Roman Urdu: translate into plain English (e.g. "ultiyaan" = vomiting, "khana nahi kha raha" = not eating).
- Be brief and clinical; the reader is a vet. Mention durations and dates when known.
- Do not diagnose or recommend medicines. You may list warning signs and useful questions.
- urgency: "emergency" if anything suggests a life-threatening problem (e.g. vomiting blood, breathing trouble,
  collapse, seizures, toxic food eaten, not eating 2+ days in a cat/very young pet); "soon" if the vet should
  see the pet within a day or two; otherwise "routine".
- headline: one sentence, the main concern.
- key_points: 2–6 short facts the vet should know, most important first.
- red_flags: 0–4 worrying signs actually present in the data (empty if none).
- questions: 2–4 short questions the vet could ask the owner next.`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    urgency: { type: "string", enum: ["emergency", "soon", "routine"] },
    headline: { type: "string" },
    key_points: { type: "array", items: { type: "string" } },
    red_flags: { type: "array", items: { type: "string" } },
    questions: { type: "array", items: { type: "string" } },
  },
  required: ["urgency", "headline", "key_points", "red_flags", "questions"],
};

const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

// Collects everything about the pet. `db` must be the admin client:
// only call this AFTER checking the user is allowed to see this case.
export async function gatherCase(db, { petId, reason, threadId = null }) {
  const [{ data: pet }, { data: logs }, { data: convos }, { data: foods }, thread] = await Promise.all([
    db.from("pets").select("*").eq("id", petId).single(),
    db.from("health_logs")
      .select("log_date, entry_type, appetite, mood, symptoms, weight_kg, notes")
      .eq("pet_id", petId).gte("log_date", daysAgo(30).slice(0, 10))
      .order("log_date", { ascending: false }).limit(20),
    db.from("conversations").select("id").eq("pet_id", petId),
    db.from("food_checks")
      .select("food, verdict, created_at")
      .eq("pet_id", petId).in("verdict", ["risky", "bad"]).gte("created_at", daysAgo(14))
      .order("created_at", { ascending: false }).limit(8),
    threadId
      ? db.from("expert_messages").select("sender_id, content, created_at")
          .eq("thread_id", threadId).order("created_at").limit(30)
      : Promise.resolve({ data: [] }),
  ]);
  if (!pet) throw new Error("Pet not found");

  // What the owner asked the AI chatbot about this pet in the last 14 days
  let questions = [];
  const ids = (convos ?? []).map((c) => c.id);
  if (ids.length) {
    const { data } = await db.from("messages")
      .select("content, safety_flag, created_at")
      .in("conversation_id", ids).eq("role", "user").gte("created_at", daysAgo(14))
      .order("created_at", { ascending: false }).limit(10);
    questions = data ?? [];
  }

  return { pet, reason, logs: logs ?? [], questions, foods: foods ?? [], chat: thread.data ?? [] };
}

export async function writeCaseSummary({ pet, reason, logs, questions, foods, chat }, ownerId) {
  const profile = [
    `Name: ${pet.name}`,
    `Species: ${pet.species}`,
    pet.breed && `Breed: ${pet.breed}`,
    `Sex: ${pet.sex ?? "unknown"}${pet.is_neutered == null ? "" : pet.is_neutered ? ", neutered" : ", not neutered"}`,
    `Age: ${petAge(pet.birth_date) ?? "unknown"}`,
    pet.weight_kg && `Weight: ${formatWeight(pet.weight_kg, pet.species)}`,
    pet.notes && `Owner's notes: ${pet.notes}`,
  ].filter(Boolean).join("\n");

  const day = (iso) => iso.slice(0, 10);
  const sections = [
    `REASON FOR CONTACT: ${reason || "Not given"}`,
    `PET:\n${profile}`,
    `HEALTH LOG, last 30 days (newest first):\n${logs.map(describeEntry).join("\n") || "No entries."}`,
    `OWNER'S QUESTIONS TO THE AI CHATBOT, last 14 days:\n${
      questions.map((q) => `${day(q.created_at)}: ${q.content}${q.safety_flag ? ` [safety alert: ${q.safety_flag}]` : ""}`).join("\n") || "None."
    }`,
    `RISKY FOODS CHECKED, last 14 days:\n${
      foods.map((f) => `${day(f.created_at)}: ${f.food} (${f.verdict})`).join("\n") || "None."
    }`,
  ];
  if (chat.length) {
    sections.push(`LIVE CHAT SO FAR:\n${chat.map((m) => `${m.sender_id === ownerId ? "Owner" : "Vet"}: ${m.content}`).join("\n")}`);
  }

  // Safety net, like the rest of Paaltu: keyword rules check every piece of text,
  // and the AI is never allowed to rate the case as safer than the rules
  const texts = [
    reason,
    ...logs.slice(0, 5).map((l) => `${l.symptoms ?? ""} ${l.notes ?? ""}`),
    ...questions.slice(0, 5).map((q) => q.content),
    ...chat.filter((m) => m.sender_id === ownerId).map((m) => m.content),
  ];
  const ruleFlags = [...new Set(texts.map((t) => t && detectEmergency(t, pet.species)?.title).filter(Boolean))];

  const response = await getOpenAI().responses.create({
    model: MODEL,
    instructions: INSTRUCTIONS,
    input: sections.join("\n\n"),
    reasoning: { effort: "low" },
    max_output_tokens: 2000,
    text: { format: { type: "json_schema", name: "case_summary", schema: SCHEMA, strict: true } },
  });
  const ai = JSON.parse(response.output_text);

  const summary = {
    urgency: ai.urgency,
    headline: ai.headline,
    key_points: ai.key_points.slice(0, 6),
    red_flags: ai.red_flags.slice(0, 4),
    questions: ai.questions.slice(0, 4),
    sources: { logs: logs.length, questions: questions.length, foods: foods.length, chat: chat.length },
  };
  if (ruleFlags.length) {
    summary.urgency = "emergency";
    summary.red_flags = [...ruleFlags.map((f) => `Safety rules flagged: ${f}`), ...summary.red_flags].slice(0, 5);
  }
  return summary;
}
