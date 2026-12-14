import "server-only";
import { getOpenAI, MODEL } from "@/lib/openai";
import { runFoodCheck } from "@/lib/ai/foodCore";

// The app's food check: same core logic the evaluation script tests
export function checkFood({ food, pet }) {
  return runFoodCheck({ getClient: getOpenAI, model: MODEL, food, pet });
}
