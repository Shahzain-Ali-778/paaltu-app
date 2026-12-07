import { ENTRY_TYPES, APPETITE, MOOD, friendlyDate } from "@/lib/healthLog";
import { formatWeight } from "@/lib/pets";
import DeleteLogButton from "@/components/DeleteLogButton";

// Shows entries grouped by day, newest first, on a vertical line
export default function LogTimeline({ entries, species }) {
  if (!entries.length) {
    return (
      <div className="rounded-[1.75rem] bg-white p-6 text-center text-muted">
        No entries yet. Start with a quick daily note: it takes 10 seconds. 🐾
      </div>
    );
  }

  // Group by date
  const days = [];
  for (const e of entries) {
    const last = days[days.length - 1];
    if (last && last.date === e.log_date) last.items.push(e);
    else days.push({ date: e.log_date, items: [e] });
  }

  return (
    <div className="space-y-6">
      {days.map((day) => (
        <section key={day.date}>
          <h4 className="mb-3 text-sm font-medium text-muted">{friendlyDate(day.date)}</h4>
          <ol className="relative space-y-3 border-l-2 border-black/5 pl-5">
            {day.items.map((e) => {
              const t = ENTRY_TYPES[e.entry_type];
              return (
                <li key={e.id} className="relative rounded-2xl bg-white p-4">
                  <span className={`absolute -left-[29px] top-5 h-3.5 w-3.5 rounded-full ring-4 ring-cream ${t.dot}`} />
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium">{t.emoji} {t.label}</p>
                    <DeleteLogButton id={e.id} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                    {e.appetite && <Tag>{APPETITE[e.appetite]}</Tag>}
                    {e.mood && <Tag>{MOOD[e.mood]}</Tag>}
                    {e.weight_kg && <Tag>⚖️ {formatWeight(e.weight_kg, species)}</Tag>}
                  </div>
                  {e.symptoms && <p className="mt-2 text-sm"><b>Symptoms:</b> {e.symptoms}</p>}
                  {e.notes && <p className="mt-1 text-sm text-ink/70">{e.notes}</p>}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Tag({ children }) {
  return <span className="rounded-full border border-black/10 px-2.5 py-1">{children}</span>;
}
