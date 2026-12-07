// Labels, emojis and colours for the health log — shared by server and browser code

export const ENTRY_TYPES = {
  daily:     { label: "Daily note", emoji: "📝", dot: "bg-lavender" },
  symptom:   { label: "Symptom",    emoji: "🤒", dot: "bg-blush" },
  weight:    { label: "Weight",     emoji: "⚖️", dot: "bg-mint" },
  vaccine:   { label: "Vaccine",    emoji: "💉", dot: "bg-peach" },
  vet_visit: { label: "Vet visit",  emoji: "🩺", dot: "bg-peach" },
};

export const APPETITE = {
  normal: "🍽️ Normal",
  less:   "🥄 Eating less",
  more:   "🍖 Eating more",
  none:   "🚫 Not eating",
};

export const MOOD = {
  happy:      "😊 Happy",
  normal:     "🙂 Normal",
  quiet:      "😐 Quiet",
  anxious:    "😟 Anxious",
  aggressive: "😠 Aggressive",
};

// Today's date on the user's device, as "2026-12-07"
export function localToday() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

// "Today", "Yesterday" or "7 Dec 2026"
export function friendlyDate(dateString) {
  const today = localToday();
  const yesterday = new Date(Date.now() - 86400000 - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  if (dateString === today) return "Today";
  if (dateString === yesterday) return "Yesterday";
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// One line describing an entry — used for the AI summary and the chatbot
export function describeEntry(e) {
  const parts = [`${e.log_date} — ${ENTRY_TYPES[e.entry_type]?.label ?? e.entry_type}`];
  if (e.appetite) parts.push(`appetite: ${e.appetite}`);
  if (e.mood) parts.push(`mood: ${e.mood}`);
  if (e.weight_kg) parts.push(`weight: ${e.weight_kg} kg`);
  if (e.symptoms) parts.push(`symptoms: ${e.symptoms}`);
  if (e.notes) parts.push(`notes: ${e.notes}`);
  return parts.join("; ");
}
