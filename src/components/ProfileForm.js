"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/auth/actions";

export default function ProfileForm({ fullName, city }) {
  const [state, formAction, pending] = useActionState(updateProfile, null);

  return (
    <form action={formAction} className="space-y-3 rounded-[1.75rem] bg-white p-6">
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Name</span>
        <input
          name="full_name"
          defaultValue={fullName ?? ""}
          className="w-full rounded-2xl border border-black/10 bg-cream px-4 py-3 outline-none focus:border-brand focus:bg-white"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">City</span>
        <input
          name="city"
          defaultValue={city ?? ""}
          placeholder="e.g. Hyderabad"
          className="w-full rounded-2xl border border-black/10 bg-cream px-4 py-3 outline-none focus:border-brand focus:bg-white"
        />
      </label>

      {state?.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state?.message && <p className="text-sm text-green-700">{state.message}</p>}

      <button
        disabled={pending}
        className="w-full rounded-full bg-ink py-3 font-medium text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}