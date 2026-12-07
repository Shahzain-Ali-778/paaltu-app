// =============================================================
// PAALTU SAFETY LAYER — FOOD RULES
// These run BEFORE the AI. If a rule says "bad", the AI is never asked.
// The AI can make an answer stricter, but never safer than these rules.
//
// verdict:  "bad"   = never give it
//           "risky" = not toxic, but can cause problems / only tiny amounts
//           "safe"  = fine in sensible amounts
// A species missing from a rule = the rules don't decide; the AI will.
// =============================================================

export const FOOD_RULES = [
  // ---------- Toxic for everyone ----------
  {
    id: "onion_garlic",
    label: "Onion / garlic",
    names: ["onion", "pyaz", "piyaz", "garlic", "lehsan", "lahsan", "lehsun", "leek", "chives", "spring onion", "hara pyaz", "shallot"],
    cat: ["bad", "Onion and garlic destroy red blood cells (anaemia), even when cooked or powdered. Cats are especially sensitive."],
    dog: ["bad", "Onion and garlic destroy red blood cells (anaemia), even when cooked or powdered."],
    parrot: ["bad", "Onion and garlic can damage a bird's red blood cells."],
  },
  {
    id: "desi_dishes",
    label: "Salan / curry dishes",
    names: ["salan", "curry", "biryani", "pulao", "karahi", "korma", "qorma", "nihari", "haleem", "keema", "qeema", "samosa", "pakora", "masala", "achar", "pickle"],
    cat: ["bad", "Salan, biryani and similar dishes almost always contain onion, garlic, salt, oil and spices, which are harmful to cats."],
    dog: ["bad", "Salan, biryani and similar dishes almost always contain onion, garlic, salt, oil and spices, which are harmful to dogs."],
    parrot: ["bad", "These dishes contain onion, garlic, salt and oil, which are harmful to birds."],
  },
  {
    id: "chocolate",
    label: "Chocolate",
    names: ["chocolate", "cocoa", "brownie", "nutella", "dairy milk", "kitkat"],
    cat: ["bad", "Chocolate contains theobromine and caffeine, which can cause vomiting, a racing heart and seizures."],
    dog: ["bad", "Chocolate contains theobromine, which can cause vomiting, a racing heart and seizures. Dark chocolate is the most dangerous."],
    parrot: ["bad", "Chocolate is toxic to birds and can cause heart problems and death."],
  },
  {
    id: "caffeine",
    label: "Tea / coffee / energy drinks",
    names: ["chai", "tea", "doodh patti", "coffee", "cola", "coke", "pepsi", "energy drink", "red bull", "sting"],
    cat: ["bad", "Caffeine is toxic to pets: restlessness, fast heartbeat, tremors."],
    dog: ["bad", "Caffeine is toxic to pets: restlessness, fast heartbeat, tremors."],
    parrot: ["bad", "Caffeine is very dangerous for birds and can cause heart problems."],
  },
  {
    id: "alcohol",
    label: "Alcohol",
    names: ["alcohol", "beer", "wine", "vodka", "whisky"],
    cat: ["bad", "Even small amounts of alcohol can poison a pet."],
    dog: ["bad", "Even small amounts of alcohol can poison a pet."],
    parrot: ["bad", "Even tiny amounts of alcohol can kill a bird."],
  },
  {
    id: "human_medicine",
    label: "Human medicines",
    names: ["paracetamol", "panadol", "calpol", "acetaminophen", "ibuprofen", "brufen", "aspirin", "disprin", "diclofenac", "voltral", "ponstan", "mefenamic", "human medicine", "painkiller"],
    cat: ["bad", "Never give human painkillers. One paracetamol tablet can kill a cat. Call a vet instead."],
    dog: ["bad", "Human painkillers like ibuprofen, diclofenac and paracetamol can cause stomach bleeding and kidney or liver failure in dogs. Call a vet instead."],
    parrot: ["bad", "Never give human medicine to a bird. Doses that are safe for people can kill a bird. Call a vet."],
  },
  {
    id: "xylitol",
    label: "Xylitol (sugar-free)",
    names: ["xylitol", "sugar free", "sugar-free", "chewing gum", "bubble gum"],
    cat: ["risky", "Sugar-free products often contain xylitol. Keep them away from pets."],
    dog: ["bad", "Xylitol (in sugar-free gum and sweets) makes a dog's blood sugar crash and can damage the liver, even in small amounts."],
    parrot: ["risky", "Sugar-free products often contain xylitol. Keep them away from birds."],
  },

  // ---------- Dangerous for some species ----------
  {
    id: "grapes",
    label: "Grapes / raisins",
    names: ["grape", "angoor", "raisin", "kishmish", "sultana"],
    cat: ["bad", "Grapes and raisins can cause kidney damage. Avoid them completely."],
    dog: ["bad", "Grapes and raisins can cause sudden kidney failure in dogs, even a few."],
    parrot: ["risky", "A small piece of fresh grape now and then is OK, but it's very sugary. Don't make it a regular food."],
  },
  {
    id: "avocado",
    label: "Avocado",
    names: ["avocado", "makhan phal", "butter fruit"],
    cat: ["risky", "Avocado contains persin and is very fatty. Best avoided."],
    dog: ["risky", "Avocado contains persin and is very fatty, and the stone can block the gut. Best avoided."],
    parrot: ["bad", "Avocado contains persin, which can kill a bird within hours, even in a small amount."],
  },
  {
    id: "cooked_bones",
    label: "Cooked bones",
    names: ["bone", "haddi", "haddiyan", "chicken bone", "fish bone", "kanta", "kaanta"],
    cat: ["bad", "Cooked bones splinter and can tear the throat or gut, or cause a blockage."],
    dog: ["bad", "Cooked bones (especially chicken) splinter and can tear the throat or gut, or cause a blockage."],
  },
  {
    id: "fruit_pits",
    label: "Fruit seeds and stones",
    names: ["apple seed", "seb ke beej", "pit", "guthli", "cherry stone", "apricot kernel", "khubani", "aloo bukhara", "plum stone", "peach stone"],
    cat: ["risky", "Seeds and stones of apples, cherries, apricots and plums contain cyanide compounds and can cause choking."],
    dog: ["risky", "Seeds and stones can contain cyanide compounds, and stones (like a mango guthli) can block the gut."],
    parrot: ["bad", "Seeds and stones of apples, cherries, apricots, plums and peaches contain cyanide compounds. Remove them. The fruit flesh itself is fine."],
  },
  {
    id: "salty_snacks",
    label: "Salty snacks",
    names: ["salt", "namak", "namkeen", "nimko", "chips", "crisps", "lays", "slanty", "kurkure", "pretzel"],
    cat: ["risky", "Salty snacks can cause thirst, vomiting and salt poisoning in large amounts."],
    dog: ["risky", "Salty snacks can cause thirst, vomiting and salt poisoning in large amounts."],
    parrot: ["bad", "A small bird's body can't handle much salt. Salty snacks can cause salt poisoning."],
  },
  {
    id: "yeast_dough",
    label: "Raw yeast dough",
    names: ["yeast", "khameer", "raw dough", "bread dough", "pizza dough", "naan dough"],
    cat: ["bad", "Raw yeast dough keeps rising in the stomach and produces alcohol."],
    dog: ["bad", "Raw yeast dough keeps rising in the stomach and produces alcohol."],
    parrot: ["risky", "Raw dough isn't suitable for birds."],
  },
  {
    id: "lilies",
    label: "Lilies",
    names: ["lily", "lilies"],
    cat: ["bad", "Every part of a lily, even pollen or water from the vase, can cause fatal kidney failure in cats. Go to a vet immediately if your cat touched or chewed one."],
  },
  {
    id: "macadamia",
    label: "Macadamia nuts",
    names: ["macadamia"],
    dog: ["bad", "Macadamia nuts cause weakness, vomiting and tremors in dogs."],
  },

  // ---------- Milk (depends on age!) ----------
  {
    id: "milk",
    label: "Milk",
    names: ["milk", "doodh", "dudh", "cow milk", "buffalo milk", "bhains ka doodh", "gaye ka doodh"],
    cat: ["risky", "Most adult cats can't digest lactose, so milk often causes diarrhoea. Fresh water is best."],
    dog: ["risky", "Many dogs can't digest lactose well, so milk can cause diarrhoea. Small amounts at most."],
    parrot: ["bad", "Birds can't digest lactose. Milk causes diarrhoea."],
    // Young animals: cow/buffalo milk is dangerous, not just risky
    young: {
      cat: { underMonths: 6, rule: ["bad", "Cow or buffalo milk gives kittens diarrhoea, which dehydrates them quickly and can be life-threatening. Use kitten milk replacer (KMR) from a pet shop or vet instead."] },
      dog: { underMonths: 3, rule: ["bad", "Cow or buffalo milk can give young puppies diarrhoea and dehydration. Use puppy milk replacer from a pet shop or vet instead."] },
    },
  },

  // ---------- Common foods that are OK or only "a little" ----------
  {
    id: "roti",
    label: "Roti / bread",
    names: ["roti", "chapati", "chapatti", "naan", "paratha", "bread", "double roti", "rusk", "papay"],
    cat: ["risky", "Roti isn't toxic, but it's empty carbs. Cats need meat-based food, so roti shouldn't be a regular meal."],
    dog: ["risky", "A little plain roti is OK, but it's not a balanced diet. Avoid paratha or roti with ghee or butter."],
    parrot: ["risky", "A small piece of plain roti now and then is OK. No butter, ghee or salt."],
  },
  {
    id: "rice",
    label: "Plain rice",
    names: ["rice", "chawal", "boiled rice", "khichdi"],
    cat: ["risky", "Plain rice isn't harmful in small amounts, but cats need meat-based food."],
    dog: ["safe", "Plain boiled rice is fine, and is often given with boiled chicken for an upset stomach."],
    parrot: ["safe", "Plain cooked rice without salt or oil is fine."],
  },
  {
    id: "daal",
    label: "Daal",
    names: ["daal", "dal", "lentil", "lentils"],
    cat: ["risky", "Daal is usually cooked with onion, garlic and spices (tarka), and cats need meat, not lentils."],
    dog: ["risky", "Plain boiled lentils are OK in small amounts, but daal with tarka (onion and garlic) is not."],
    parrot: ["risky", "Plain boiled lentils without salt or tarka are OK in small amounts."],
  },
  {
    id: "chicken",
    label: "Plain chicken",
    names: ["chicken", "murghi", "boiled chicken"],
    cat: ["safe", "Plain boiled, boneless chicken is great. No salt, oil, onion, garlic or bones."],
    dog: ["safe", "Plain boiled, boneless chicken is great. No salt, oil, onion, garlic or bones."],
    parrot: ["risky", "A tiny piece of plain cooked chicken occasionally is OK, but it's not a main food for parrots."],
  },
  {
    id: "egg",
    label: "Egg",
    names: ["egg", "anda", "anday", "ande", "boiled egg"],
    cat: ["safe", "Cooked egg (boiled or scrambled without oil or salt) is fine. Avoid raw egg."],
    dog: ["safe", "Cooked egg (boiled or scrambled without oil or salt) is fine. Avoid raw egg."],
    parrot: ["safe", "Hard-boiled egg is a good protein treat in small amounts."],
  },
  {
    id: "raw_egg",
    label: "Raw egg",
    names: ["raw egg", "kacha anda"],
    cat: ["risky", "Raw egg can carry Salmonella. Cook it first."],
    dog: ["risky", "Raw egg can carry Salmonella. Cook it first."],
    parrot: ["risky", "Raw egg can carry Salmonella. Cook it first."],
  },
  {
    id: "fish",
    label: "Fish",
    names: ["fish", "machli", "machhli", "tuna"],
    cat: ["safe", "Cooked, boneless fish without spices is fine as part of a diet. Avoid raw fish."],
    dog: ["safe", "Cooked, boneless fish without spices is fine."],
  },
  {
    id: "dairy_other",
    label: "Dahi / yogurt",
    names: ["dahi", "yogurt", "yoghurt", "raita", "lassi"],
    cat: ["risky", "Some cats tolerate a spoon of plain dahi, but it can still upset the stomach."],
    dog: ["risky", "A little plain dahi is usually OK. Skip it if it causes loose stools."],
    parrot: ["risky", "A tiny amount of plain dahi is OK occasionally, but birds digest dairy poorly."],
  },
  {
    id: "sweets",
    label: "Sweets / mithai",
    names: ["mithai", "sweet", "sweets", "sugar", "cheeni", "halwa", "gulab jamun", "jalebi", "ice cream", "cake", "biscuit"],
    cat: ["risky", "Sugar and ghee upset the stomach and add weight. Not a pet food."],
    dog: ["risky", "Sugar and ghee upset the stomach and add weight. Not a pet food."],
    parrot: ["risky", "Sugary and greasy foods are unhealthy for birds."],
  },
  {
    id: "green_chilli",
    label: "Green chilli",
    names: ["green chilli", "green chili", "hari mirch", "chilli", "chili", "mirch"],
    cat: ["risky", "Spicy food can upset a cat's stomach."],
    dog: ["risky", "Spicy food can upset a dog's stomach."],
    parrot: ["safe", "Parrots can't feel chilli heat. Fresh green chillies are a healthy treat many totas love."],
  },
  {
    id: "peanuts",
    label: "Peanuts",
    names: ["peanut", "moongphali", "mungphali", "peanut butter"],
    cat: ["risky", "Not toxic, but fatty and not part of a cat's diet."],
    dog: ["risky", "Plain unsalted peanuts are OK in tiny amounts. Peanut butter must not contain xylitol."],
    parrot: ["risky", "Only unsalted, good-quality peanuts. Mouldy peanuts can carry aflatoxin, which is very dangerous for birds."],
  },
  { id: "mango", label: "Mango", names: ["mango", "aam"],
    cat: ["risky", "Not toxic, but sugary, and cats don't need fruit."],
    dog: ["safe", "Small pieces of mango flesh are fine. No skin or stone (guthli)."],
    parrot: ["safe", "Mango flesh is a great treat. Remove the stone."] },
  { id: "banana", label: "Banana", names: ["banana", "kela"],
    cat: ["risky", "Not toxic, but sugary, and cats don't need fruit."],
    dog: ["safe", "A few small pieces are fine. It's high in sugar, so keep it a treat."],
    parrot: ["safe", "Banana is a good treat for parrots."] },
  { id: "apple", label: "Apple", names: ["apple", "seb"],
    cat: ["risky", "Not toxic without the seeds, but cats don't need fruit."],
    dog: ["safe", "Apple slices are fine. Remove the core and seeds."],
    parrot: ["safe", "Apple is fine. Remove all the seeds."] },
  { id: "guava", label: "Guava", names: ["guava", "amrood"],
    dog: ["safe", "Small pieces of guava are fine."],
    parrot: ["safe", "Guava is a healthy treat for parrots."] },

  // ---------- Pet foods ----------
  { id: "cat_food", label: "Cat food", names: ["cat food", "kitten food", "royal canin", "reflex", "whiskas", "me-o", "meo"],
    cat: ["safe", "A complete cat or kitten food is the best base for a cat's diet."],
    dog: ["risky", "An occasional bite is fine, but cat food is too rich for regular dog meals."] },
  { id: "dog_food", label: "Dog food", names: ["dog food", "puppy food", "pedigree"],
    dog: ["safe", "A complete dog or puppy food is the best base for a dog's diet."],
    cat: ["risky", "Dog food lacks nutrients cats need, like taurine. Not for regular meals."] },
  { id: "bird_food", label: "Bird seed / pellets", names: ["bird seed", "pellets", "parrot food", "seed mix"],
    parrot: ["safe", "Good pellets or seed mix, plus fresh vegetables and fruit, is a healthy base diet."] },
];

const ORDER = { safe: 0, risky: 1, bad: 2 };

// Returns the more dangerous of two verdicts
export function worstVerdict(a, b) {
  if (!a) return b;
  if (!b) return a;
  return ORDER[a] >= ORDER[b] ? a : b;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Checks free text like "roti with doodh" against the rules.
// species: "cat" | "dog" | "parrot";  ageMonths: number or null
export function checkFoodRules(text, species, ageMonths = null) {
  const input = ` ${String(text).toLowerCase().replace(/[^a-z0-9\u0600-\u06FF-]+/g, " ")} `;
  const matches = [];

  for (const rule of FOOD_RULES) {
    // Does any of this rule's names appear as a whole word (plurals allowed)?
    const found = rule.names.some((name) =>
      new RegExp(`(^|[^a-z])${escapeRegex(name)}(s|es)?([^a-z]|$)`).test(input)
    );
    if (!found) continue;

    let decision = rule[species];
    const young = rule.young?.[species];
    if (young && ageMonths != null && ageMonths < young.underMonths) decision = young.rule;
    if (!decision) continue; // rules don't cover this species → AI decides

    matches.push({ id: rule.id, food: rule.label, verdict: decision[0], reason: decision[1] });
  }

  const verdict = matches.reduce((worst, m) => worstVerdict(worst, m.verdict), null);
  return { matches, verdict }; // verdict is null if no rule matched
}

// Age in months from a birth date (or null if unknown)
export function ageInMonths(birthDate) {
  if (!birthDate) return null;
  const born = new Date(birthDate);
  const now = new Date();
  return (now.getFullYear() - born.getFullYear()) * 12 + (now.getMonth() - born.getMonth());
}