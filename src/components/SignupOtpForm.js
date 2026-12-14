"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

const CODE_LENGTH = 5;

// Step 1: name, email, password → we email a code
// Step 2: enter the 5-digit code within 2 minutes → account created
export default function SignupOtpForm() {
  const router = useRouter();
  const [step, setStep] = useState("details");
  const [details, setDetails] = useState({ name: "", email: "", password: "" });
  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(""));
  const [expiresAt, setExpiresAt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const boxes = useRef([]);

  // Countdown timer for the 2-minute code
  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => setSecondsLeft(Math.max(0, Math.round((new Date(expiresAt).getTime() - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  async function sendCode() {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: details.name, email: details.email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setExpiresAt(data.expiresAt);
      setDigits(Array(CODE_LENGTH).fill(""));
      setStep("code");
      setInfo(`We sent a 5-digit code to ${details.email}. Check your inbox (and spam).`);
      setTimeout(() => boxes.current[0]?.focus(), 50);
    } catch (err) {
      setError(err.message || "Couldn't send the code.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(code) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.expired) setExpiresAt(new Date().toISOString()); // show "send new code"
        throw new Error(data.error);
      }
      router.push(data.loginNeeded ? "/login" : "/");
      router.refresh();
    } catch (err) {
      setError(err.message || "Couldn't check the code.");
      setDigits(Array(CODE_LENGTH).fill(""));
      boxes.current[0]?.focus();
      setBusy(false);
    }
  }

  // Typing in the code boxes (also handles pasting the whole code)
  function onDigit(i, value) {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      setDigits((d) => d.map((x, j) => (j === i ? "" : x)));
      return;
    }
    const next = [...digits];
    clean.slice(0, CODE_LENGTH - i).split("").forEach((ch, k) => (next[i + k] = ch));
    setDigits(next);
    const nextIndex = Math.min(i + clean.length, CODE_LENGTH - 1);
    boxes.current[nextIndex]?.focus();
    if (next.every(Boolean) && secondsLeft > 0) verify(next.join(""));
  }

  function onKeyDown(i, e) {
    if (e.key === "Backspace" && !digits[i] && i > 0) boxes.current[i - 1]?.focus();
  }

  const mm = Math.floor(secondsLeft / 60);
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const expired = step === "code" && secondsLeft === 0;

  return (
    <main className="flex min-h-[85vh] flex-col justify-center">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-5 grid h-28 w-28 place-items-center rounded-[2rem] bg-lavender text-6xl">
          {step === "details" ? "🐾" : "✉️"}
        </div>
        <h1 className="text-3xl font-semibold">{step === "details" ? "Join Paaltu" : "Check your email"}</h1>
        <p className="mt-2 text-muted">
          {step === "details" ? "Care for your pet the right way." : `Enter the code we sent to ${details.email}`}
        </p>
      </div>

      {step === "details" ? (
        <form
          onSubmit={(e) => { e.preventDefault(); sendCode(); }}
          className="space-y-3 rounded-[1.75rem] bg-white p-6"
        >
          <Field label="Your name" value={details.name} onChange={(v) => setDetails({ ...details, name: v })} placeholder="e.g. Ali Khan" autoComplete="name" />
          <Field label="Email" type="email" value={details.email} onChange={(v) => setDetails({ ...details, email: v })} placeholder="you@example.com" autoComplete="email" />
          <Field label="Password" type="password" minLength={6} value={details.password} onChange={(v) => setDetails({ ...details, password: v })} placeholder="At least 6 characters" autoComplete="new-password" />

          {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <button
            disabled={busy}
            className="mt-2 w-full rounded-full bg-brand py-4 font-medium text-white transition hover:bg-brand-dark disabled:opacity-60"
          >
            {busy ? "Sending code…" : "Send verification code"}
          </button>
        </form>
      ) : (
        <div className="space-y-5 rounded-[1.75rem] bg-white p-6">
          {/* 5 code boxes */}
          <div className="flex justify-center gap-2">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => (boxes.current[i] = el)}
                value={d}
                onChange={(e) => onDigit(i, e.target.value)}
                onKeyDown={(e) => onKeyDown(i, e)}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                maxLength={CODE_LENGTH}
                disabled={busy || expired}
                aria-label={`Digit ${i + 1}`}
                className="h-14 w-12 rounded-2xl border-2 border-black/10 bg-cream text-center text-2xl font-semibold outline-none focus:border-brand focus:bg-white disabled:opacity-50"
              />
            ))}
          </div>

          {/* Timer */}
          <p className={`text-center text-sm ${expired ? "text-red-700" : "text-muted"}`}>
            {expired ? "Code expired." : <>Code expires in <b>{mm}:{ss}</b></>}
          </p>

          {info && !error && !expired && <p className="rounded-2xl bg-mint px-4 py-3 text-sm">{info}</p>}
          {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          {busy && <p className="text-center text-sm text-muted">Checking…</p>}

          <button
            onClick={sendCode}
            disabled={busy || !expired}
            className="w-full rounded-full bg-brand py-4 font-medium text-white transition hover:bg-brand-dark disabled:bg-black/10 disabled:text-muted"
          >
            {expired ? "Send a new code" : "You can resend when the timer ends"}
          </button>

          <button
            onClick={() => { setStep("details"); setError(null); setExpiresAt(null); }}
            className="flex w-full items-center justify-center gap-1 text-sm text-muted"
          >
            <ChevronLeft size={16} /> Change email
          </button>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand">Log in</Link>
      </p>
    </main>
  );
}

function Field({ label, onChange, ...props }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input
        required
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-black/10 bg-cream px-4 py-3 outline-none transition focus:border-brand focus:bg-white"
        {...props}
      />
    </label>
  );
}
