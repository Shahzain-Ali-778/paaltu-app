# 🐾 Paaltu — AI pet care for Pakistan

Paaltu helps pet owners in Pakistan care for **cats, dogs and parrots** the right way.
Many people don't know basic pet care: for example, feeding cow's milk to a rescued kitten,
which can give it dangerous diarrhoea. Paaltu combines **veterinary safety rules** with an
**AI assistant** so owners get fast, safe, Pakistan-specific advice.

> University AI course project. Demo clinic only; Paaltu gives general guidance, not a diagnosis.

## Features

| Feature | What it does |
|---|---|
| 🐱 Pet profiles | Several pets per user: species, breed, age, weight, notes, photo |
| 🍽️ Food checker | "Can my pet eat this?" → Safe / Be careful / Not safe, with a reason (English + Roman Urdu) |
| 💬 AI chatbot | Pet-aware answers that cite trusted vet sources (ASPCA, Cornell, VCA, WHO) |
| 🚨 Emergency detection | 13 emergency types caught **before** the AI, with instant first-aid steps |
| 📒 Health log | Daily appetite/mood, symptoms, weight, vaccines; timeline, weight chart, AI summary |
| 🩺 Vet appointments | Book a demo clinic vet; taken slots hidden; vet dashboard to confirm |
| 🔴 Live vet chat | Real-time owner ↔ vet chat (Supabase Realtime) |

## How the AI is kept safe

```
User message
   │
   ├─► ① Emergency rules (regex, English + Roman Urdu) ── match → fixed first-aid card, NO AI
   ├─► ② Toxic-food rules (~35 foods, species- and age-aware) ── "bad" → answer without AI
   ├─► ③ Care-card retrieval (19 trusted cards, keyword scoring) → context + citations
   └─► ④ OpenAI gpt-6.1-terra (pet profile + health log + rule findings + cards)
           └─► ⑤ Safety net: the final verdict can never be SAFER than the rules
```

## Evaluation

| Test | Command | What it measures |
|---|---|---|
| Toxic-food rules | `npm run test:food` | Toxic-food recall and accuracy (34 cases) |
| Emergency + retrieval | `npm run test:chat` | Emergency recall and precision (34 cases), care-card ranking (12) |
| Real AI | `npm run eval:ai` | Food-checker accuracy and dangerous misses (25), chatbot pass rate via AI judge (9), citation rate, latency, cost. Saves `evaluation/REPORT.md` |

## Tech stack

- **Next.js 16** (App Router) + **Tailwind CSS 4**: mobile-first UI
- **Supabase**: Postgres, Auth, Storage (pet photos), Realtime (live chat), Row Level Security
- **OpenAI** `gpt-6.1-terra` via the Responses API (Structured Outputs for the food checker)
- **Vercel**: hosting

## Security

- **Row Level Security** on every table: owners see only their own pets, logs, chats and bookings.
- Vets see a pet's details and log **only** for pets booked with them or chats they picked up.
- Vet accounts can't be self-registered; an admin links a verified vet in the database.
- The OpenAI key stays on the server (`server-only`); it is never sent to the browser.
- AI rate limits: 20 chat messages and 30 food checks per user per 10 minutes.

## Run it locally

1. Install **Node.js** (LTS) and run `npm install`.
2. Create `.env.local` in the project folder:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   OPENAI_API_KEY=your-openai-key
   OPENAI_MODEL=gpt-6.1-terra
   ```
3. In Supabase → SQL Editor, run the scripts in `supabase/` in order (01 → 04).
4. `npm run dev` → open http://localhost:3000

## Project structure

```
src/
  app/            pages (home, pets, food, chat, log, vet, live, login, signup, profile) + API routes
  components/     UI building blocks
  lib/
    safety/       foods.js (toxic-food rules), emergency.js (emergency rules)
    knowledge/    careCards.js (trusted sources + search)
    ai/           foodCore.js, chatCore.js (AI pipelines shared by the app and the evaluation)
    supabase/     Supabase clients for browser, server and proxy
scripts/          test-food-rules, test-chat-safety, evaluate-ai
supabase/         database scripts (tables, security, storage, booking)
```

## Future work

- Smarter search with AI embeddings (pgvector) instead of keyword matching
- A real partner clinic, an admin page for verifying vets, and push notifications
- Urdu (نستعلیق) interface and voice input
- Review of all rules and care cards by a licensed vet
