// Shared helpers for pets — used by many pages

export const SPECIES = {
  cat:    { label: "Cat",    plural: "Cats",    emoji: "🐱", bg: "bg-lavender" },
  dog:    { label: "Dog",    plural: "Dogs",    emoji: "🐶", bg: "bg-peach" },
  parrot: { label: "Parrot", plural: "Parrots", emoji: "🦜", bg: "bg-mint" },
};

// Common breeds in Pakistan — shown as suggestions (users can still type anything)
export const BREEDS = {
  cat: ["Desi (local)", "Persian", "Siamese", "Bengal", "British Shorthair", "Mixed"],
  dog: ["Desi (local)", "German Shepherd", "Labrador", "Golden Retriever", "Husky", "Rottweiler", "Bully Kutta", "Mixed"],
  parrot: ["Ringneck (Tota)", "Alexandrine (Raw Tota)", "Budgie", "Cockatiel", "Lovebird", "African Grey", "Mixed"],
};

// Turns a birth date into "3 months" or "2 years"
export function petAge(birthDate) {
  if (!birthDate) return null;
  const born = new Date(birthDate);
  const now = new Date();
  const months =
    (now.getFullYear() - born.getFullYear()) * 12 + (now.getMonth() - born.getMonth());
  if (months < 1) return "Under 1 month";
  if (months < 12) return `${months} month${months === 1 ? "" : "s"}`;
  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"}`;
}

// Turns a storage path like "user-id/photo.jpg" into a full image link
export function photoUrl(path) {
  if (!path) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/pet-photos/${path}`;
}

// Shows weight nicely: parrots in grams, others in kg
export function formatWeight(kg, species) {
  if (kg == null) return null;
  if (species === "parrot" && kg < 1) return `${Math.round(kg * 1000)} g`;
  return `${Number(kg)} kg`;
}