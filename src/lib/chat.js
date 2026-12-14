import "server-only";
import { getOpenAI, MODEL } from "@/lib/openai";
import { runChat } from "@/lib/ai/chatCore";

// The app's chatbot: same core logic the evaluation script tests
export function answerChat({ question, pet, history, recentLogs }) {
  return runChat({ getClient: getOpenAI, model: MODEL, question, pet, history, recentLogs });
}
