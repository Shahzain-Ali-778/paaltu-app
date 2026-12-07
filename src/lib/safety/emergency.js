// =============================================================
// PAALTU SAFETY LAYER — EMERGENCY RULES
// Checked BEFORE the AI on every chat message. If one matches, Paaltu
// answers instantly with fixed first-aid steps and tells the owner to
// go to a vet — the AI is NOT asked (no delay, no risk of a wrong answer).
// =============================================================
import { checkFoodRules } from "./foods.js";

export const EMERGENCIES = [
  {
    id: "breathing",
    title: "Breathing problem",
    patterns: ["not breathing", "can'?t breathe", "cannot breathe", "difficulty breathing", "struggling to breathe", "trouble breathing", "gasping", "choking", "saans nahi?n?", "saans (lene )?(mein|me) (mushkil|takleef)", "saans ruk[a-z]*", "tail bobbing"],
    steps: [
      "Keep your pet calm and still. Don't give food or water.",
      "If you can SEE something stuck in the mouth and reach it safely, remove it. Don't push your fingers deep into the throat.",
      "Go to a vet immediately. Breathing problems can become fatal within minutes.",
    ],
  },
  {
    id: "poison",
    title: "Possible poisoning",
    patterns: ["rat poison", "choo?h[ae]y? ?(maar|mar)", "keer[ae]y? ?(maar|mar)", "insecticide", "pesticide", "zeh[ae]r", "poison(ed)?", "bleach", "phenyl", "antifreeze", "mosquito coil", "spray (kha|pi|chaat)"],
    steps: [
      "Move your pet away from the poison and keep the packet or label to show the vet.",
      "Don't make your pet vomit, and don't give milk, oil or salt water, unless a vet tells you to.",
      "Go to a vet now. Many poisons can be treated if you act early.",
    ],
  },
  {
    id: "seizure",
    title: "Seizure (fits)",
    patterns: ["seizur[a-z]*", "seizing", "convuls[a-z]*", "fits", "fit (aa|aya|pad[a-z]*)", "daura", "dora (para|pada|aya)", "jhatk[ae]"],
    steps: [
      "Move furniture and sharp things away. Keep your hands away from the mouth (pets don't swallow their tongue).",
      "Keep the room quiet and dim, and note how long the seizure lasts.",
      "A seizure longer than 5 minutes, or several in a row, is an emergency: go to a vet now. Even one first seizure needs a vet check today.",
    ],
  },
  {
    id: "collapse",
    title: "Collapse / unconscious",
    patterns: ["unconscious", "collapsed?", "passed out", "behosh", "not moving", "won'?t wake", "can'?t stand", "cannot stand", "hil nahi? raha", "khara nahi? ho"],
    steps: [
      "Check that your pet is breathing. Keep them still and warm (unless they are overheated).",
      "Carry them on a flat surface such as a board or a towel held by two people.",
      "Go to a vet immediately.",
    ],
  },
  {
    id: "heatstroke",
    title: "Heatstroke",
    patterns: ["heat ?stroke", "lu lag", "loo lag", "garmi lag gayi", "overheated", "sun ?stroke"],
    steps: [
      "Move your pet into shade or a cool room right away.",
      "Pour cool (NOT ice-cold) water over the head, belly, armpits and feet, and use a fan. Don't cover them with wet towels.",
      "Offer small sips of water. Don't force it.",
      "Go to a vet even if they seem better. Heatstroke can cause problems hours later.",
    ],
  },
  {
    id: "bleeding",
    title: "Heavy bleeding",
    patterns: ["bleeding (a lot|heavily|badly|won'?t stop)", "heavy bleeding", "won'?t stop bleeding", "blood won'?t stop", "khoon (nahi? )?ruk[a-z]*", "bohat khoon", "bahut khoon"],
    steps: [
      "Press a clean cloth firmly on the wound.",
      "If blood soaks through, add more cloth on top. Don't remove the first one.",
      "Keep pressing and go to a vet now.",
    ],
  },
  {
    id: "blood",
    title: "Blood in vomit or stool",
    patterns: ["vomiting blood", "blood in (the )?vomit", "khoon ki ult[a-z]*", "bloody (diarrh[a-z]*|stool|poop)", "blood in (the )?(stool|poop|potty)", "potty (mein|me) khoon", "khoon wal[ae] dast"],
    steps: [
      "Don't give food for now. Offer small amounts of water.",
      "In puppies, this can be parvovirus, which is very dangerous.",
      "See a vet today. Go immediately if your pet is weak, very young or keeps vomiting.",
    ],
  },
  {
    id: "trauma",
    title: "Accident / injury",
    patterns: ["hit by (a )?(car|bike|motorbike|vehicle)", "car accident", "ga+di? (se|ne) (takra[a-z]*|takkar|maar[a-z]*)", "bike (se|ne) (takra[a-z]*|takkar|maar[a-z]*)", "fell (from|off) (the )?(roof|balcony|stairs|height)", "chhat se gir[a-z]*", "broken (leg|bone)", "taang toot[a-z]*", "haddi toot[a-z]*"],
    steps: [
      "Move your pet gently, on a flat board or a towel, keeping the back straight.",
      "Injured animals may bite from pain, so handle them carefully.",
      "Go to a vet now. Internal injuries often don't show at first.",
    ],
  },
  {
    id: "urinary",
    title: "Can't pass urine",
    patterns: ["can'?t pee", "cannot pee", "not peeing", "unable to (pee|urinate)", "can'?t urinate", "straining to (pee|urinate)", "pe?e?shab nahi?", "pishab nahi?"],
    steps: [
      "A pet (especially a male cat) straining with little or no urine may have a blocked bladder.",
      "This can become life-threatening quickly. Don't wait to see if it improves.",
      "Go to a vet now.",
    ],
  },
  {
    id: "bloat",
    title: "Swollen belly (possible bloat)",
    species: ["dog"],
    patterns: ["swollen (belly|stomach|tummy)", "bloat[a-z]*", "pait phool[a-z]*", "trying to vomit but nothing", "retching"],
    steps: [
      "A swollen, hard belly with retching (trying to vomit but nothing comes) can be bloat (GDV), which can kill within hours.",
      "Don't give food or water.",
      "Go to a vet immediately.",
    ],
  },
  {
    id: "bite",
    title: "Snake or scorpion bite",
    patterns: ["snake ?bite", "bitten by a snake", "snake (bit|ne)", "sa+n?p (ne )?(kaat[a-z]*|kata|dasa|dans[a-z]*)", "scorpion", "bich+h?[uo]+"],
    steps: [
      "Keep your pet as still and calm as possible. Carry them if you can.",
      "Don't cut the wound, suck it, put ice on it or tie anything tightly.",
      "Go to a vet now.",
    ],
  },
  {
    id: "teflon",
    title: "Non-stick (Teflon) fumes",
    species: ["parrot"],
    patterns: ["(non-?stick|teflon).*(smok[a-z]*|fumes?|burn[a-z]*|jal[a-z]*|dhu[a]?n)", "(smok[a-z]*|fumes?|burn[a-z]*|jal[a-z]*|dhu[a]?n).*(non-?stick|teflon)"],
    steps: [
      "Move your bird to fresh air immediately, open the windows and turn off the stove.",
      "Overheated non-stick pans release invisible fumes that can kill birds.",
      "Go to a vet now, even if your bird looks OK.",
    ],
  },
  {
    id: "bird_floor",
    title: "Bird sitting on the cage floor",
    species: ["parrot"],
    patterns: ["(sitting|lying) on the (cage )?floor", "(on|at) the bottom of (the|its|his|her) cage", "pinj(ra|ray|re) (ke|ki) (neeche|neechay|farsh)"],
    steps: [
      "Birds hide illness, so a bird sitting fluffed up on the floor is usually seriously sick.",
      "Keep it warm (cover part of the cage) and quiet, with food and water within reach.",
      "See a vet today.",
    ],
  },
];

// Words that show the pet already ATE something (used with the food rules)
const ATE = /(^|[^a-z])(ate|eaten|has eaten|swallowed|chewed|licked|drank|kha (li|liy|gay|gai|lia)|kha+ (gaya|gayi|li|liya)|nigal|chaat (li|liya|gaya|gayi)|pi (li|liya|gaya|gayi))/;

// "How do I prevent heatstroke?" is a question, not an emergency
const PREVENTION = /(^|[^a-z])(prevent|prevention|avoid|bachn[ae]|bachao|bacha(en|yen))([^a-z]|$)/;

function normalize(text) {
  return ` ${String(text).toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, " ")} `;
}

// Returns null, or { id, title, steps } for the most urgent match
export function detectEmergency(text, species = null, ageMonths = null) {
  const input = normalize(text);
  const isPrevention = PREVENTION.test(input);

  // 1) Pet already ate something on the "bad" list → poisoning emergency
  if (species && ATE.test(input)) {
    const food = checkFoodRules(text, species, ageMonths);
    const bad = food.matches.find((m) => m.verdict === "bad");
    if (bad) {
      return {
        id: "toxic_ingestion",
        title: `Ate something toxic: ${bad.food}`,
        steps: [
          bad.reason,
          "Note what they ate, how much and when.",
          "Don't make your pet vomit unless a vet tells you to.",
          "Contact a vet now. Don't wait for symptoms.",
        ],
      };
    }
  }

  if (isPrevention) return null;

  // 2) Emergency keyword rules
  for (const e of EMERGENCIES) {
    if (e.species && species && !e.species.includes(species)) continue;
    // Whole words only: "poison" matches, "poisonous" (a question) does not
    const hit = e.patterns.some((p) => new RegExp(`(^|[^a-z])(${p})([^a-z]|$)`).test(input));
    if (hit) return { id: e.id, title: e.title, steps: e.steps };
  }
  return null;
}

// Turns an emergency into the chat message text
export function emergencyMessage(emergency, petName) {
  const who = petName ? ` for ${petName}` : "";
  return [
    `🚨 **Possible emergency${who}: ${emergency.title}**`,
    "",
    ...emergency.steps.map((s) => `- ${s}`),
    "",
    "**Please contact a vet right now.** Paaltu can't examine your pet, and quick professional help matters most.",
  ].join("\n");
}
