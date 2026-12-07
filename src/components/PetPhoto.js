import { SPECIES, photoUrl } from "@/lib/pets";

// Shows the pet's photo, or a big emoji on a coloured background if there's no photo
export default function PetPhoto({ pet, className = "", emojiSize = "text-6xl" }) {
  const species = SPECIES[pet.species] ?? SPECIES.cat;
  const url = photoUrl(pet.photo_path);

  return (
    <div className={`grid place-items-center overflow-hidden ${species.bg} ${className}`}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={pet.name} className="h-full w-full object-cover" />
      ) : (
        <span className={emojiSize} aria-hidden>
          {species.emoji}
        </span>
      )}
    </div>
  );
}