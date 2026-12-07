"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { resizeImage } from "@/lib/resizeImage";
import { SPECIES, BREEDS, photoUrl } from "@/lib/pets";

// One form for both "Add pet" and "Edit pet".
// If `pet` is given, we're editing; otherwise we're adding a new one.
export default function PetForm({ pet }) {
  const router = useRouter();
  const supabase = createClient();
  const isEdit = Boolean(pet);

  const [species, setSpecies] = useState(pet?.species ?? "cat");
  const [photoFile, setPhotoFile] = useState(null);
  const [preview, setPreview] = useState(photoUrl(pet?.photo_path));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  function onPhotoChosen(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    setPhotoFile(file);
    setPreview(URL.createObjectURL(file)); // show it straight away
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const form = new FormData(e.currentTarget);
      const { data: auth } = await supabase.auth.getUser();
      const userId = auth.user?.id;
      if (!userId) throw new Error("You're logged out. Please log in again.");

      // 1) Upload the photo (if a new one was chosen)
      let photoPath = pet?.photo_path ?? null;
      if (photoFile) {
        const small = await resizeImage(photoFile);
        const newPath = `${userId}/${crypto.randomUUID()}.jpg`; // each user has their own folder
        const { error: uploadError } = await supabase.storage
          .from("pet-photos")
          .upload(newPath, small, { contentType: "image/jpeg" });
        if (uploadError) throw uploadError;

        // Remove the old photo so storage doesn't fill up
        if (pet?.photo_path) await supabase.storage.from("pet-photos").remove([pet.photo_path]);
        photoPath = newPath;
      }

      // 2) Save the pet's details
      const weight = form.get("weight_kg");
      const neutered = form.get("is_neutered");
      const details = {
        name: String(form.get("name")).trim(),
        species,
        breed: String(form.get("breed")).trim() || null,
        sex: form.get("sex"),
        birth_date: form.get("birth_date") || null,
        weight_kg: weight ? Number(weight) : null,
        is_neutered: neutered === "" ? null : neutered === "yes",
        notes: String(form.get("notes")).trim() || null,
        photo_path: photoPath,
      };

      const query = isEdit
        ? supabase.from("pets").update(details).eq("id", pet.id).select("id").single()
        : supabase.from("pets").insert(details).select("id").single();

      const { data: saved, error: saveError } = await query;
      if (saveError) throw saveError;

      router.push(`/pets/${saved.id}`);
      router.refresh();
    } catch (err) {
      setError(err.message ?? "Something went wrong. Please try again.");
      setSaving(false);
    }
  }

  const neuteredDefault = pet?.is_neutered == null ? "" : pet.is_neutered ? "yes" : "no";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Photo picker */}
      <label className="mx-auto block w-fit cursor-pointer text-center">
        <div
          className={`relative grid h-36 w-36 place-items-center overflow-hidden rounded-[2rem] ${SPECIES[species].bg}`}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Pet photo" className="h-full w-full object-cover" />
          ) : (
            <span className="text-7xl">{SPECIES[species].emoji}</span>
          )}
          <span className="absolute bottom-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-white shadow">
            <Camera size={18} />
          </span>
        </div>
        <span className="mt-2 block text-sm text-muted">{preview ? "Change photo" : "Add a photo"}</span>
        <input type="file" accept="image/*" onChange={onPhotoChosen} className="hidden" />
      </label>

      <div className="space-y-4 rounded-[1.75rem] bg-white p-6">
        {/* Species pills */}
        <div>
          <span className="mb-2 block text-sm font-medium">Type of pet</span>
          <div className="flex gap-2">
            {Object.entries(SPECIES).map(([key, s]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSpecies(key)}
                className={`flex-1 rounded-full py-3 text-sm font-medium transition ${
                  species === key ? "bg-ink text-white" : "bg-cream text-ink"
                }`}
              >
                {s.emoji} {s.label}
              </button>
            ))}
          </div>
        </div>

        <Field label="Name" name="name" required defaultValue={pet?.name} placeholder="e.g. Billo" />

        <Field
          label="Breed"
          name="breed"
          list="breed-options"
          defaultValue={pet?.breed}
          placeholder="Start typing or pick one"
        />
        <datalist id="breed-options">
          {BREEDS[species].map((b) => (
            <option key={b} value={b} />
          ))}
        </datalist>

        <div className="grid grid-cols-2 gap-3">
          <Select label="Sex" name="sex" defaultValue={pet?.sex ?? "unknown"}>
            <option value="unknown">Not sure</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
          </Select>
          <Select label="Neutered / spayed?" name="is_neutered" defaultValue={neuteredDefault}>
            <option value="">Not sure</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Birth date"
            name="birth_date"
            type="date"
            defaultValue={pet?.birth_date ?? ""}
            max={new Date().toISOString().slice(0, 10)}
            hint="A rough date is fine"
          />
          <Field
            label="Weight (kg)"
            name="weight_kg"
            type="number"
            step="0.01"
            min="0.01"
            defaultValue={pet?.weight_kg ?? ""}
            placeholder={species === "parrot" ? "e.g. 0.12" : "e.g. 3.5"}
            hint={species === "parrot" ? "120 g = 0.12 kg" : null}
          />
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Notes</span>
          <textarea
            name="notes"
            rows={3}
            defaultValue={pet?.notes ?? ""}
            placeholder="Allergies, health problems, what they usually eat…"
            className="w-full rounded-2xl border border-black/10 bg-cream px-4 py-3 outline-none focus:border-brand focus:bg-white"
          />
        </label>
      </div>

      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-full bg-brand py-4 font-medium text-white transition hover:bg-brand-dark disabled:opacity-60"
      >
        {saving ? "Saving…" : isEdit ? "Save changes" : "Add pet"}
      </button>
    </form>
  );
}

function Field({ label, hint, ...inputProps }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input
        className="w-full rounded-2xl border border-black/10 bg-cream px-4 py-3 outline-none focus:border-brand focus:bg-white"
        {...inputProps}
      />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

function Select({ label, children, ...selectProps }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <select
        className="w-full rounded-2xl border border-black/10 bg-cream px-4 py-3 outline-none focus:border-brand focus:bg-white"
        {...selectProps}
      >
        {children}
      </select>
    </label>
  );
}