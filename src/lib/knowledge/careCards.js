// =============================================================
// PAALTU CARE CARDS — the chatbot's trusted knowledge library
// Each card is a SHORT summary in our own words of a trusted page.
// The chatbot finds the most relevant cards for a question, gives them
// to the AI, and shows them as sources ("Retrieval-Augmented Generation").
// species: which pets the card applies to.
// keywords: extra words people might type, incl. Roman Urdu.
// =============================================================

export const CARE_CARDS = [
  {
    id: "cat-diet",
    title: "What cats need to eat",
    species: ["cat"],
    keywords: ["food", "diet", "eat", "daily", "feed", "feeding", "khana", "khilana", "taurine", "meat", "gosht", "cat food", "nutrition", "carnivore"],
    content: "Cats are obligate carnivores: they need nutrients found only in animal products, so they can't live healthily on roti, rice or vegetables. Feed a complete cat food made for their life stage (kitten or adult). Keep clean, fresh water available at all times. Treats and extras should be no more than about 10–15% of daily calories.",
    source: "Cornell Feline Health Center",
    url: "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feeding-your-cat",
  },
  {
    id: "cat-meals",
    title: "How often to feed a cat",
    species: ["cat"],
    keywords: ["how often", "meals", "times a day", "kitni baar", "din mein", "schedule", "portion", "kitten", "bacha"],
    content: "Kittens need several small meals a day. Between six months and one year, twice-daily feeding is usually best. Adult cats (about one year and older) do well on one or two meals a day. Set meal times help you notice quickly if your cat stops eating.",
    source: "Cornell Feline Health Center",
    url: "https://www.vet.cornell.edu/departments/cornell-feline-health-center/health-information/feline-health-topics/how-often-should-you-feed-your-cat",
  },
  {
    id: "cat-water",
    title: "Keeping cats hydrated (hot weather)",
    species: ["cat"],
    keywords: ["water", "paani", "pani", "drink", "dehydrated", "dehydration", "summer", "garmi", "hot", "heat"],
    content: "Water is essential for temperature control, digestion and organ health, and dehydration can cause serious problems. Always keep fresh water out, ideally in more than one place. Wet food, or adding water to food, is a good way to increase how much a cat drinks, which helps in Pakistan's hot summers.",
    source: "Cornell Feline Health Center",
    url: "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/hydration",
  },
  {
    id: "orphan-kitten",
    title: "Feeding a rescued or orphaned kitten",
    species: ["cat"],
    keywords: ["kitten", "bacha", "billi ka bacha", "rescued", "found", "mila", "orphan", "stray", "milk", "doodh", "kmr", "milk replacer", "bottle", "newborn", "baby cat"],
    content: "Very young kittens need commercial kitten milk replacer (KMR), not cow's or buffalo milk: mother's milk has much more protein, and cow's milk often causes diarrhoea. Milk replacer should be the only food until about 3–4 weeks of age, then slowly start weaning onto kitten food. Warm the milk to about body temperature (test it on your wrist). A vet check is important for any rescued kitten.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/feeding-orphaned-kittens",
  },
  {
    id: "orphan-puppy",
    title: "Feeding an orphaned puppy",
    species: ["dog"],
    keywords: ["puppy", "pilla", "kutte ka bacha", "orphan", "rescued", "newborn", "milk", "doodh", "milk replacer", "bottle"],
    content: "Newborn orphaned puppies need a puppy milk replacer until about three weeks of age. Cow's and goat's milk are not good enough: they are low in the protein and fat puppies need. Around three weeks, puppies can start on moistened puppy food. Ask a vet about amounts and how often to feed.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/puppy-orphaned",
  },
  {
    id: "people-foods",
    title: "Human foods that are dangerous for pets",
    species: ["cat", "dog", "parrot"],
    keywords: ["toxic", "poisonous", "safe", "can eat", "kha sakta", "kha sakti", "human food", "chocolate", "grapes", "onion", "garlic", "avocado", "xylitol", "caffeine", "salt", "dough"],
    content: "Common human foods that can harm pets include chocolate, coffee and caffeine, alcohol and raw yeast dough, xylitol (in sugar-free products), grapes and raisins, onions and garlic, macadamia nuts, avocado (especially for birds), very salty foods, and milk and dairy. If you think your pet ate one of these, note how much and contact a vet.",
    source: "ASPCA Animal Poison Control",
    url: "https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets",
  },
  {
    id: "lilies",
    title: "Lilies are deadly for cats",
    species: ["cat"],
    keywords: ["lily", "lilies", "flower", "phool", "plant", "pollen", "bouquet", "vase", "kidney"],
    content: "Lilies (true lilies and daylilies) can cause kidney failure in cats. Even a small bite of a leaf, licking pollen off their fur, or drinking vase water can be enough. Keep lilies out of homes with cats. If a cat had any contact with a lily, it needs a vet immediately, because early treatment can prevent kidney failure.",
    source: "ASPCA Animal Poison Control",
    url: "https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/lily",
  },
  {
    id: "cat-urinary",
    title: "Male cat straining to pee",
    species: ["cat"],
    keywords: ["pee", "urine", "peshab", "pishab", "litter", "straining", "blocked", "bladder", "male cat", "billa", "blood in urine"],
    content: "Urinary problems are one of the most common reasons cats see a vet. The most dangerous one is a blocked urethra, mostly in male cats: the cat strains in the litter box but passes little or no urine and becomes more and more distressed. This is life-threatening and needs a vet immediately.",
    source: "Cornell Feline Health Center",
    url: "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-lower-urinary-tract-disease",
  },
  {
    id: "dog-heatstroke",
    title: "Heatstroke in dogs",
    species: ["dog"],
    keywords: ["heat", "heatstroke", "garmi", "summer", "hot", "panting", "haanp", "loadshedding", "walk", "sun", "dhoop", "cool"],
    content: "Heatstroke happens when a dog's body temperature rises too high. Signs include heavy panting, sticky or dark gums, weakness and collapse. Cool the dog slowly with cool (not cold) water on the head, belly, armpits and feet, and don't cover them with wet cloths, which trap heat. Then see a vet. In Pakistani summers, walk dogs early morning or late evening, and always provide shade and water, especially during loadshedding.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/heat-stroke-in-dogs",
  },
  {
    id: "dog-vomiting",
    title: "When vomiting needs a vet",
    species: ["dog", "cat"],
    keywords: ["vomit", "vomiting", "ulti", "ultiyan", "throwing up", "sick", "bimar", "stomach", "pait"],
    content: "Many short bouts of vomiting settle within 24 hours. See a vet straight away if vomiting comes with fever, tiredness, not eating, belly pain, diarrhoea or dehydration, if there's blood in the vomit, or if you think your pet swallowed something toxic or stuck. If your pet otherwise seems well but keeps vomiting for more than a day or two, see a vet.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/vomiting-in-dogs",
  },
  {
    id: "dog-diarrhea",
    title: "Diarrhoea: when to worry",
    species: ["dog", "cat"],
    keywords: ["diarrhea", "diarrhoea", "dast", "loose motion", "loose stool", "potty", "poop", "patli"],
    content: "If frequent liquid or very soft stools continue for more than two days, see a vet. Go sooner if your pet is tired, refusing food, vomiting or has blood in the stool. Puppies and kittens can become dehydrated very quickly, so don't wait with young animals.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/diarrhea-in-dogs",
  },
  {
    id: "parvo",
    title: "Parvovirus in puppies",
    species: ["dog"],
    keywords: ["parvo", "parvovirus", "puppy", "pilla", "bloody diarrhea", "khoon", "vomiting", "vaccine", "unvaccinated"],
    content: "Parvovirus mainly affects young or unvaccinated dogs and causes vomiting, diarrhoea (often bloody), weakness and not eating. It can be fatal. It spreads through infected dogs' faeces and survives a long time in the environment. Vaccination is the best protection, usually given at around 8, 12 and 16 weeks of age.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/parvovirus-in-dogs",
  },
  {
    id: "dog-vaccines",
    title: "Vaccines for puppies and dogs",
    species: ["dog"],
    keywords: ["vaccine", "vaccination", "teeka", "teekay", "injection", "shots", "puppy", "pilla", "booster", "rabies", "distemper", "parvo", "schedule"],
    content: "Core dog vaccines protect against distemper, hepatitis (adenovirus), parvovirus and rabies. The combination vaccine is usually given at least three times, 3–4 weeks apart, starting at 6–8 weeks of age and finishing at or after 16 weeks. Your vet will set the exact schedule and boosters.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/vaccines-for-dogs",
  },
  {
    id: "cat-vaccines",
    title: "Vaccines for kittens and cats",
    species: ["cat"],
    keywords: ["vaccine", "vaccination", "teeka", "teekay", "injection", "shots", "kitten", "bacha", "booster", "rabies", "schedule", "indoor"],
    content: "Kitten vaccines usually start at 6–8 weeks of age and are repeated every 3–4 weeks until about 16 weeks. Core vaccines protect against feline distemper (panleukopenia), herpesvirus, calicivirus and rabies. Rabies is usually given once at 12–16 weeks. Indoor cats need vaccines too.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/vaccination-are-booster-vaccines-necessary-for-cats",
  },
  {
    id: "rabies",
    title: "Rabies and dog bites",
    species: ["dog", "cat"],
    keywords: ["rabies", "bite", "kaata", "kaat", "scratch", "street dog", "stray", "awara kutta", "vaccine", "teeka"],
    content: "Rabies is almost always fatal once symptoms appear, and dog bites or scratches cause most human cases, mainly in Asia and Africa. Vaccinating dogs is the best way to prevent it. If a person is bitten or scratched, wash the wound well with soap and water straight away and get medical care for rabies vaccination quickly.",
    source: "World Health Organization",
    url: "https://www.who.int/news-room/fact-sheets/detail/rabies",
  },
  {
    id: "parrot-diet",
    title: "What parrots should eat",
    species: ["parrot"],
    keywords: ["food", "diet", "feed", "khana", "seeds", "daana", "dana", "pellets", "tota", "parrot", "budgie", "cockatiel", "lovebird", "ringneck"],
    content: "A seed-only diet is a common cause of illness in pet parrots: seeds are high in fat and missing important vitamins and minerals. Vets recommend good-quality pellets as the base of the diet, plus fresh vegetables and a little fruit, with seeds only as a small part or a treat. Switch a seed-eating bird to pellets slowly, with your vet's help.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/african-grey-feeding",
  },
  {
    id: "parrot-fruit-veg",
    title: "Fruits and vegetables for birds",
    species: ["parrot"],
    keywords: ["fruit", "phal", "vegetable", "sabzi", "veg", "greens", "mango", "aam", "guava", "amrood", "chilli", "mirch", "carrot", "gajar"],
    content: "Pet birds should get a variety of vegetables every day, plus a small amount of fruit, alongside their base diet. Fresh produce should be about 20–40% of the diet. If your bird always picks one favourite food, offer less of it so it tries other foods.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/fruits-and-vegetables-in-bird-diets",
  },
  {
    id: "parrot-teflon",
    title: "Non-stick pans can kill birds",
    species: ["parrot"],
    keywords: ["teflon", "non-stick", "nonstick", "pan", "kitchen", "cooking", "smoke", "fumes", "dhuan", "breathing", "sudden death"],
    content: "Non-stick (PTFE/Teflon) cookware releases invisible, odourless fumes when overheated, and these are toxic to birds. Sudden death can be the only sign, and small birds like budgies are the most sensitive. Keep birds well away from the kitchen and never let non-stick pans overheat or burn.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/teflon-polytetrafluoroethylene-poisoning-in-birds",
  },
  {
    id: "emergency-signs",
    title: "Signs your pet needs a vet urgently",
    species: ["cat", "dog", "parrot"],
    keywords: ["emergency", "urgent", "serious", "when", "vet", "doctor", "hospital", "breathing", "seizure", "bleeding", "poison", "weak"],
    content: "Get urgent vet care for: breathing difficulty, swallowing poison or a foreign object, bleeding that won't stop, blood in vomit, stool or urine, repeated vomiting or unproductive retching, a swollen hard belly, seizures, collapse or sudden weakness, eye injuries, straining to urinate (especially a male cat), heatstroke, snake bites, and accidents such as being hit by a car or a fall.",
    source: "VCA Animal Hospitals",
    url: "https://vcahospitals.com/know-your-pet/emergencies-in-dogs",
  },
];

// Small words to ignore when searching (English + Roman Urdu)
const STOP = new Set(("a an the is are was were be been my our your his her its it this that what which who how why when where can could should would will do does did i me we you he she they to of in on at for with and or but not no if so as from by about mera meri mere hamara ka ki ke ko se hai hain tha thi kya kyun kaise kab kahan aur ya bhi ye yeh wo woh main mein me hum tum aap kar karna karta karti raha rahi hota hoti nahi nahin please plz").split(" "));

function words(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
}

// Finds the most relevant cards for a question (simple keyword scoring)
export function searchCareCards(question, species = null, limit = 3) {
  const q = words(question);
  const qText = ` ${q.join(" ")} `;
  if (!q.length) return [];

  const scored = CARE_CARDS
    .filter((card) => !species || card.species.includes(species))
    .map((card) => {
      let score = 0;
      for (const kw of card.keywords) {
        // multi-word keywords ("milk replacer") match as a phrase
        if (kw.includes(" ")) { if (qText.includes(` ${kw} `)) score += 4; }
        else if (q.some((w) => w === kw || (kw.length >= 5 && w.startsWith(kw.slice(0, 5))))) score += 3;
      }
      const titleWords = words(card.title);
      score += q.filter((w) => titleWords.includes(w)).length * 2;
      const contentWords = new Set(words(card.content));
      score += q.filter((w) => contentWords.has(w)).length;
      return { card, score };
    })
    .filter((s) => s.score >= 4)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map((s) => s.card);
}
