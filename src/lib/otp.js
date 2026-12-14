// One-time codes: create, scramble (hash) and compare safely
import "server-only";
import crypto from "node:crypto";

export const OTP_MINUTES = 2;        // code expires after 2 minutes
export const OTP_MAX_ATTEMPTS = 5;   // wrong guesses allowed per code
export const RESEND_SECONDS = 30;    // wait between "send code" clicks
export const MAX_CODES_PER_HOUR = 5; // per email address

// A random 5-digit code from 10000 to 99999 (crypto = truly unpredictable)
export function generateCode() {
  return String(crypto.randomInt(10000, 100000));
}

// We never store the code itself — only this scrambled version
export function hashCode(email, code) {
  if (!process.env.OTP_SECRET) throw new Error("OTP_SECRET is missing. Add it to .env.local (and to Vercel).");
  return crypto.createHmac("sha256", process.env.OTP_SECRET).update(`${email.toLowerCase()}:${code}`).digest("hex");
}

// Compares in constant time, so attackers can't learn anything from timing
export function codesMatch(storedHash, email, code) {
  const a = Buffer.from(storedHash, "hex");
  const b = Buffer.from(hashCode(email, code), "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}
