// =============================================================
// FOOD CHECK — the core logic (rules → AI → safety net)
// Plain JavaScript with relative imports, so BOTH the app and the
// evaluation script (scripts/evaluate-ai.mjs) use the exact same code.
// =============================================================
import { checkFoodRules, worstVerdict, ageInMonths } from "../safety/foods.js";
import { petAge } from "../pets.js";

// The exact shape we force the AI to answer in (Structured Outputs)
export const FOOD_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["understood", "verdict", "reason", "items"],
  properties: {
    understood: { type: "boolean", description: "false if the input is not a food or makes no sense" },
    verdict: { type: "string", enum: ["safe", "risky", "bad"] },
    reason: { type: "string", description: "1–2 short, simple sentences" },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["food", "verdict", "reason"],
        properties: {
          food: { type: "string" },
          verdict: { type: "string", enum: ["safe", "risky", "bad"] },
          reason: { type: "string" },
        },
      },
    },
  },
};

export const FOOD_INSTRUCTIONS = `You are Paaltu's food safety checker for pet owners in Pakistan.
You judge whether a food is safe for ONE specific pet (cat, dog or parrot).

Rules:
- Answer "safe", "risky" or "bad".
  safe  = fine in sensible amounts.
  risky = not toxic, but can cause problems, only tiny amounts, or depends on how it's prepared.
  bad   = should never be given.
- Think about how the food is USUALLY made in Pakistan (e.g. salan has onion, garlic, oil and masala).
- Use the pet's species, age and weight. Be extra careful with kittens, puppies and small birds.
- If you are unsure, choose "risky", never "safe".
- "Safety rule findings" come from vets' toxic-food lists. You must NEVER give a safer verdict than them.
- Split mixed inputs (e.g. "roti with daal") into items.
- Reasons: plain, simple English (1–2 short sentences), no medical jargon. If the user wrote in Roman Urdu, you may add a few Roman Urdu words.
- If the input is not a food or makes no sense, set understood=false.`;

// getClient: a function that returns an OpenAI client (may throw if no key)
export async function runFoodCheck({ getClient, model, food, pet }) {
  const months = ageInMonths(pet.birth_date);
  const rules = checkFoodRules(food, pet.species, months);

  // 1) A rule says BAD → answer immediately. No AI needed (fast, free, reliable).
  if (rules.verdict === "bad") {
    const badOnes = rules.matches.filter((m) => m.verdict === "bad");
    return {
      verdict: "bad",
      reason: badOnes.map((m) => m.reason).join(" "),
      items: rules.matches,
      decidedBy: "rules",
    };
  }

  // 2) Otherwise ask the AI, giving it the pet profile and any rule findings
  const petInfo = [
    `Species: ${pet.species}`,
    pet.breed && `Breed: ${pet.breed}`,
    `Age: ${petAge(pet.birth_date) ?? "unknown"}`,
    pet.weight_kg && `Weight: ${pet.weight_kg} kg`,
    pet.notes && `Owner's notes: ${pet.notes}`,
  ].filter(Boolean).join("\n");

  const ruleInfo = rules.matches.length
    ? rules.matches.map((m) => `- ${m.food}: ${m.verdict.toUpperCase()} — ${m.reason}`).join("\n")
    : "None matched.";

  try {
    const response = await getClient().responses.create({
      model,
      instructions: FOOD_INSTRUCTIONS,
      input: `PET:\n${petInfo}\n\nSAFETY RULE FINDINGS:\n${ruleInfo}\n\nFOOD TO CHECK: ${food}`,
      reasoning: { effort: "low" },
      max_output_tokens: 2000,
      text: { format: { type: "json_schema", name: "food_check", schema: FOOD_SCHEMA, strict: true } },
    });

    const ai = JSON.parse(response.output_text);
    if (!ai.understood) return { notFood: true, reason: ai.reason, usage: response.usage };

    // 3) Safety net: the final answer can never be safer than the rules
    const verdict = worstVerdict(ai.verdict, rules.verdict);
    return {
      verdict,
      reason: verdict === ai.verdict ? ai.reason : rules.matches.map((m) => m.reason).join(" "),
      items: ai.items,
      decidedBy: "ai",
      usage: response.usage,
    };
  } catch (error) {
    console.error("OpenAI error:", error.message);

    // If the AI is down but rules found something, still answer from the rules
    if (rules.verdict) {
      return {
        verdict: rules.verdict,
        reason: rules.matches.map((m) => m.reason).join(" "),
        items: rules.matches,
        decidedBy: "rules",
      };
    }
    throw new Error("The AI checker isn't available right now. Please try again in a minute.");
  }
}
