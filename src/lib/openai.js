// The OpenAI connection. "server-only" makes the build FAIL if any browser
// code ever imports this file — so your API key can never leak to the browser.
import "server-only";
import OpenAI from "openai";

export const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
export const MODEL = process.env.OPENAI_MODEL || "gpt-6.1-terra";