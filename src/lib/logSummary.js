import "server-only";
import { getOpenAI, MODEL } from "@/lib/openai";
import { describeEntry } from "@/lib/healthLog";
import { detectEmergency, emergencyMessage } from "@/lib/safety/emergency";
import { petAge } from "@/lib/pets";

const INSTRUCTIONS = `You are Paaltu, a careful pet-care assistant for owners in Pakistan.
You will get a pet's profile and its health log from the last 30 days.

Write a short health summary for the owner:
- 3–5 bullet points ("- ") about patterns you notice: appetite, mood, symptoms, weight changes, vaccines.
- Point out anything worrying, e.g. not eating for 2+ days, repeated vomiting, weight change of 10% or more, symptoms getting worse, a very young or tiny pet that seems unwell.
- End with ONE line starting "**Next step:**", either "keep logging" or "see a vet" (say how soon).
- Never diagnose with certainty or name medicines.
- Plain simple English, no headings. Under 120 words.`;

export async function summariseLog({ pet, entries }) {
  // Safety first: any recent emergency words in symptoms or notes?
  const recentText = entries.slice(0, 5).map((e) => `${e.symptoms ?? ""} ${e.notes ?? ""}`).join(" ");
  const emergency = detectEmergency(recentText, pet.species);

  const profile = [
    `Name: ${pet.name}`,
    `Species: ${pet.species}`,
    pet.breed && `Breed: ${pet.breed}`,
    `Age: ${petAge(pet.birth_date) ?? "unknown"}`,
    pet.notes && `Owner's notes: ${pet.notes}`,
  ].filter(Boolean).join("\n");

  const response = await getOpenAI().responses.create({
    model: MODEL,
    instructions: INSTRUCTIONS,
    input: `PET:\n${profile}\n\nHEALTH LOG (newest first):\n${entries.map(describeEntry).join("\n")}`,
    reasoning: { effort: "low" },
    max_output_tokens: 1500,
  });

  const summary = response.output_text?.trim() || "Couldn't create a summary right now.";
  return emergency ? `${emergencyMessage(emergency, pet.name)}\n\n${summary}` : summary;
}
