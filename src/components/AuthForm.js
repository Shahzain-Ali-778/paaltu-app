"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup } from "@/app/auth/actions";

export default function AuthForm({ mode }) {
  const isSignup = mode === "signup";
  const [state, formAction, pending] = useActionState(isSignup ? signup : login, null);

  return (
    <main className="flex min-h-[85vh] flex-col justify-center">
      {/* Logo / hero */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-5 grid h-28 w-28 place-items-center rounded-[2rem] bg-lavender text-6xl">
          🐾
        </div>
        <h1 className="text-3xl font-semibold">{isSignup ? "Join Paaltu" : "Welcome back"}</h1>
        <p className="mt-2 text-muted">
          {isSignup ? "Care for your pet the right way." : "Log in to see your pets."}
        </p>
      </div>

      <form action={formAction} className="space-y-3 rounded-[1.75rem] bg-white p-6">
        {isSignup && (
          <Field label="Your name" name="full_name" type="text" placeholder="e.g. Ali Khan" autoComplete="name" />
        )}
        <Field label="Email" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
        <Field
          label="Password"
          name="password"
          type="password"
          placeholder={isSignup ? "At least 6 characters" : "Your password"}
          autoComplete={isSignup ? "new-password" : "current-password"}
          minLength={6}
        />

        {state?.error && (
          <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>
        )}
        {state?.message && (
          <p className="rounded-2xl bg-mint px-4 py-3 text-sm text-ink">{state.message}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 w-full rounded-full bg-brand py-4 font-medium text-white transition hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? "Please wait…" : isSignup ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {isSignup ? "Already have an account? " : "New to Paaltu? "}
        <Link href={isSignup ? "/login" : "/signup"} className="font-medium text-brand">
          {isSignup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </main>
  );
}

function Field({ label, ...inputProps }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input
        required
        className="w-full rounded-2xl border border-black/10 bg-cream px-4 py-3 outline-none transition focus:border-brand focus:bg-white"
        {...inputProps}
      />
    </label>
  );
}