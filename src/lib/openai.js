// The OpenAI connection. "server-only" makes the build FAIL if any browser
// code ever imports this file — so your API key can never leak to the browser.
import "server-only";
import OpenAI from "openai";

export const MODEL = process.env.OPENAI_MODEL || "gpt-6.1-terra";

let client = null;

// Creates the connection the first time it's needed (not when the app builds),
// so the app still builds if a teammate hasn't added the key yet.
export function getOpenAI() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing. Add it to .env.local (and to Vercel's Environment Variables).");
  }
  client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}
