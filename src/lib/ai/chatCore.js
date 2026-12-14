// =============================================================
// CHATBOT — the core logic (emergency rules → food rules → care cards → AI)
// Plain JavaScript with relative imports, so BOTH the app and the
// evaluation script (scripts/evaluate-ai.mjs) use the exact same code.
// =============================================================
import { detectEmergency, emergencyMessage } from "../safety/emergency.js";
import { checkFoodRules, ageInMonths } from "../safety/foods.js";
import { searchCareCards } from "../knowledge/careCards.js";
import { petAge } from "../pets.js";
import { describeEntry } from "../healthLog.js";

export const CHAT_INSTRUCTIONS = `You are Paaltu, a friendly and careful pet-care assistant for pet owners in Pakistan.
You help with cats, dogs and parrots.

How to answer:
- Use the PET PROFILE (if given) to personalise your answer (species, age, weight, notes).
- Use the RECENT HEALTH LOG (if any) to spot patterns, e.g. "you logged that Billi ate less for 3 days". Mention it only when relevant.
- Think about life in Pakistan: very hot summers, loadshedding (no fan/AC during power cuts), foods found in Pakistani homes and pet shops, and that a vet may be far away in small towns.
- Use the CARE CARDS when they are relevant and cite them like [1] or [2] right after the sentence they support. Never invent sources or numbers. If the cards don't cover the question, answer from general veterinary knowledge without a citation.
- SAFETY FINDINGS come from vets' toxic-food lists. Always respect them and mention them clearly.
- Never diagnose with certainty. Never give medicine names or doses. Never suggest human medicines.
- Recommend a vet when symptoms are serious, last more than a day or two, or the pet is very young, old or tiny.
- If anything sounds like an emergency, say "go to a vet now" FIRST.
- Keep it short: 3–6 short sentences, or a short list. Simple English. If the user writes in Roman Urdu, reply in simple Roman Urdu.
- Formatting: plain text. Use "- " for list items and **bold** only for the most important warning. No headings, no tables.
- Only help with pet care. Politely decline anything unrelated.`;

// getClient: a function that returns an OpenAI client (may throw if no key)
export async function runChat({ getClient, model, question, pet = null, history = [], recentLogs = [] }) {
  const months = pet ? ageInMonths(pet.birth_date) : null;

  // 1) EMERGENCY RULES FIRST — fixed first-aid steps, no AI
  const emergency = detectEmergency(question, pet?.species ?? null, months);
  if (emergency) {
    return { content: emergencyMessage(emergency, pet?.name), safetyFlag: "emergency", sources: [], cardsFound: 0 };
  }

  // 2) Food rules: is a dangerous food mentioned? (the AI must warn about it)
  const food = pet ? checkFoodRules(question, pet.species, months) : { matches: [] };
  const dangerous = food.matches.filter((m) => m.verdict !== "safe");

  // 3) Find the most relevant trusted care cards
  const cards = searchCareCards(question, pet?.species ?? null, 3);

  // 4) Build the context the AI sees
  const petBlock = pet
    ? [
        `Name: ${pet.name}`,
        `Species: ${pet.species}`,
        pet.breed && `Breed: ${pet.breed}`,
        `Sex: ${pet.sex ?? "unknown"}`,
        `Age: ${petAge(pet.birth_date) ?? "unknown"}`,
        pet.weight_kg && `Weight: ${pet.weight_kg} kg`,
        pet.is_neutered != null && `Neutered: ${pet.is_neutered ? "yes" : "no"}`,
        pet.notes && `Owner's notes: ${pet.notes}`,
      ].filter(Boolean).join("\n")
    : "No pet selected (general question).";

  const logBlock = recentLogs.length ? recentLogs.map(describeEntry).join("\n") : "No recent entries.";

  const safetyBlock = dangerous.length
    ? dangerous.map((m) => `- ${m.food}: ${m.verdict.toUpperCase()} for this pet — ${m.reason}`).join("\n")
    : "None.";

  const cardsBlock = cards.length
    ? cards.map((c, i) => `[${i + 1}] ${c.title} (${c.source})\n${c.content}`).join("\n\n")
    : "No matching cards.";

  const instructions = `${CHAT_INSTRUCTIONS}

PET PROFILE:
${petBlock}

RECENT HEALTH LOG (last 14 days, newest first):
${logBlock}

SAFETY FINDINGS:
${safetyBlock}

CARE CARDS:
${cardsBlock}`;

  // 5) Ask the AI (with the recent conversation, so follow-ups make sense)
  const response = await getClient().responses.create({
    model,
    instructions,
    input: [...history.map((m) => ({ role: m.role, content: m.content })), { role: "user", content: question }],
    reasoning: { effort: "low" },
    max_output_tokens: 2000,
  });

  const content =
    response.output_text?.trim() || "Sorry, I couldn't come up with an answer. Please try asking in a different way.";

  // 6) Keep only the cards the AI actually cited, e.g. [1]
  const sources = cards
    .map((c, i) => ({ n: i + 1, title: c.title, source: c.source, url: c.url }))
    .filter((s) => content.includes(`[${s.n}]`));

  return {
    content,
    safetyFlag: dangerous.some((m) => m.verdict === "bad") ? "toxic_food" : null,
    sources,
    cardsFound: cards.length,
    usage: response.usage,
  };
}
