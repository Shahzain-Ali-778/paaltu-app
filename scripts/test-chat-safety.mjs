// Run with:  npm run test:chat
// 1) Emergency detection: does Paaltu catch real emergencies (recall)
//    without raising false alarms on normal questions (precision)?
// 2) Care-card search: does the right card come up first?
import { detectEmergency } from "../src/lib/safety/emergency.js";
import { searchCareCards } from "../src/lib/knowledge/careCards.js";

// [message, species, should it be an emergency?]
const EMERGENCY_CASES = [
  ["My cat is not breathing properly", "cat", true],
  ["meri billi saans nahi le rahi", "cat", true],
  ["my dog ate rat poison", "dog", true],
  ["kutte ne choohay maar dawai kha li", "dog", true],
  ["my dog is having a seizure", "dog", true],
  ["billi ko daura para hai", "cat", true],
  ["my dog collapsed in the heat", "dog", true],
  ["sheru behosh ho gaya", "dog", true],
  ["I think my dog has heatstroke", "dog", true],
  ["kutte ko lu lag gayi hai", "dog", true],
  ["the wound won't stop bleeding", "cat", true],
  ["puppy is vomiting blood", "dog", true],
  ["my dog was hit by a car", "dog", true],
  ["billi chhat se gir gayi", "cat", true],
  ["my male cat can't pee and keeps going to the litter box", "cat", true],
  ["billa peshab nahi kar raha", "cat", true],
  ["dog's belly is swollen and he keeps retching", "dog", true],
  ["snake bite on my dog's leg", "dog", true],
  ["my parrot is sitting on the cage floor", "parrot", true],
  ["the non-stick pan burned and there was smoke near my tota", "parrot", true],
  ["my kitten ate chocolate", "cat", true],
  ["billi ne lily ka phool chaat liya", "cat", true],
  ["my dog ate a whole bunch of angoor", "dog", true],
  ["my cat licked paracetamol", "cat", true],
  // NOT emergencies
  ["what should I feed my kitten?", "cat", false],
  ["how do I prevent heatstroke in summer?", "dog", false],
  ["is chocolate poisonous for dogs?", "dog", false],
  ["which vaccines does my puppy need?", "dog", false],
  ["my parrot only eats seeds, is that ok?", "parrot", false],
  ["billi ko kitni baar khana dena chahiye", "cat", false],
  ["how often should I bathe my dog", "dog", false],
  ["my cat is sleeping a lot today", "cat", false],
  ["can my tota eat hari mirch?", "parrot", false],
  ["how to keep my dog cool during loadshedding", "dog", false],
];

// [question, species, expected first card id]
const SEARCH_CASES = [
  ["I found a kitten, can I give it milk?", "cat", "orphan-kitten"],
  ["what should my cat eat every day", "cat", "cat-diet"],
  ["how many times a day should I feed my cat", "cat", "cat-meals"],
  ["my dog is panting a lot in the garmi", "dog", "dog-heatstroke"],
  ["which vaccines does my puppy need", "dog", "dog-vaccines"],
  ["kitten ko teeka kab lagwana hai", "cat", "cat-vaccines"],
  ["my tota only eats daana", "parrot", "parrot-diet"],
  ["is a non-stick pan dangerous for my budgie", "parrot", "parrot-teflon"],
  ["my puppy has bloody diarrhea", "dog", "parvo"],
  ["a street dog bit my brother", "dog", "rabies"],
  ["is lily safe near my cat", "cat", "lilies"],
  ["my dog keeps vomiting since morning", "dog", "dog-vomiting"],
];

let tp = 0, fp = 0, fn = 0, tn = 0;
const mistakes = [];
for (const [msg, species, expected] of EMERGENCY_CASES) {
  const got = Boolean(detectEmergency(msg, species, 24));
  if (got && expected) tp++;
  else if (got && !expected) { fp++; mistakes.push(`  ✗ false alarm: "${msg}"`); }
  else if (!got && expected) { fn++; mistakes.push(`  ✗ missed: "${msg}"`); }
  else tn++;
}

let searchHits = 0;
for (const [q, species, expectedId] of SEARCH_CASES) {
  const top = searchCareCards(q, species)[0];
  if (top?.id === expectedId) searchHits++;
  else mistakes.push(`  ✗ search "${q}": expected ${expectedId}, got ${top?.id ?? "nothing"}`);
}

const pct = (a, b) => `${a}/${b} (${Math.round((a / b) * 100)}%)`;
console.log("\nPaaltu chat safety test");
console.log(`Emergency recall:    ${pct(tp, tp + fn)}   ← real emergencies caught`);
console.log(`Emergency precision: ${pct(tp, tp + fp)}   ← alarms that were real`);
console.log(`Care-card search:    ${pct(searchHits, SEARCH_CASES.length)}   ← right card ranked first`);
console.log(mistakes.length ? "\nMistakes:\n" + mistakes.join("\n") : "\nAll cases passed ✓");
