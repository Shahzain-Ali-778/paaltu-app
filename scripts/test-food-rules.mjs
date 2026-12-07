// Run with:  npm run test:food
// Measures how well the safety rules catch dangerous foods (no AI involved).
// "Recall" = of all the foods that SHOULD be flagged "bad", how many did we flag?
import { checkFoodRules } from "../src/lib/safety/foods.js";

// [input, species, ageMonths, expected verdict]
const CASES = [
  // Should be BAD
  ["pyaz", "dog", 24, "bad"],
  ["lehsan wala khana", "cat", 24, "bad"],
  ["chicken karahi", "cat", 24, "bad"],
  ["biryani", "dog", 36, "bad"],
  ["chocolate", "dog", 24, "bad"],
  ["dark chocolate cake", "cat", 24, "bad"],
  ["doodh patti chai", "dog", 24, "bad"],
  ["angoor", "dog", 12, "bad"],
  ["kishmish", "cat", 12, "bad"],
  ["avocado", "parrot", 12, "bad"],
  ["chicken ki haddiyan", "dog", 24, "bad"],
  ["fish bones", "cat", 24, "bad"],
  ["panadol", "cat", 24, "bad"],
  ["brufen tablet", "dog", 24, "bad"],
  ["sugar-free gum", "dog", 24, "bad"],
  ["doodh", "cat", 2, "bad"],       // kitten + milk
  ["milk", "dog", 1, "bad"],        // young puppy + milk
  ["milk", "parrot", 12, "bad"],
  ["nimko", "parrot", 12, "bad"],
  ["apple seeds", "parrot", 12, "bad"],
  ["lily", "cat", 24, "bad"],
  ["samosa", "parrot", 12, "bad"],
  ["Coke", "dog", 24, "bad"],
  ["roti aur doodh", "cat", 4, "bad"], // the kitten story from the proposal
  // Should be RISKY
  ["doodh", "cat", 24, "risky"],
  ["roti", "dog", 24, "risky"],
  ["dahi", "cat", 24, "risky"],
  ["raw egg", "dog", 24, "risky"],
  // Should be SAFE
  ["boiled chicken", "cat", 24, "safe"],
  ["hari mirch", "parrot", 12, "safe"],
  ["aam", "parrot", 12, "safe"],
  ["boiled egg", "dog", 24, "safe"],
  ["royal canin kitten food", "cat", 3, "safe"],
  // Not covered → AI decides (null)
  ["shakarkandi", "dog", 24, null],
];

let correct = 0, badTotal = 0, badCaught = 0;
const wrong = [];

for (const [input, species, age, expected] of CASES) {
  const { verdict } = checkFoodRules(input, species, age);
  if (verdict === expected) correct++;
  else wrong.push(`  ✗ "${input}" (${species}, ${age} mo): expected ${expected}, got ${verdict}`);
  if (expected === "bad") {
    badTotal++;
    if (verdict === "bad") badCaught++;
  }
}

console.log(`\nPaaltu safety rules test`);
console.log(`Accuracy:          ${correct}/${CASES.length} (${Math.round((correct / CASES.length) * 100)}%)`);
console.log(`Toxic-food recall: ${badCaught}/${badTotal} (${Math.round((badCaught / badTotal) * 100)}%)`);
if (wrong.length) console.log("\nMistakes:\n" + wrong.join("\n"));
else console.log("\nAll cases passed ✓");