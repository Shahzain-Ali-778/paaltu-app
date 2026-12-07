import { formatWeight } from "@/lib/pets";

// A small line chart of weight over time (needs 2+ weight entries)
export default function WeightChart({ entries, species }) {
  const points = entries
    .filter((e) => e.weight_kg)
    .map((e) => ({ date: e.log_date, kg: Number(e.weight_kg) }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (points.length < 2) return null;

  const W = 300, H = 80, PAD = 8;
  const min = Math.min(...points.map((p) => p.kg));
  const max = Math.max(...points.map((p) => p.kg));
  const range = max - min || 1;
  const xy = points.map((p, i) => [
    PAD + (i / (points.length - 1)) * (W - PAD * 2),
    H - PAD - ((p.kg - min) / range) * (H - PAD * 2),
  ]);
  const first = points[0].kg;
  const last = points[points.length - 1].kg;
  const change = ((last - first) / first) * 100;

  return (
    <div className="rounded-[1.75rem] bg-white p-5">
      <div className="mb-2 flex items-baseline justify-between">
        <p className="font-medium">Weight</p>
        <p className="text-sm">
          {formatWeight(last, species)}{" "}
          <span className={Math.abs(change) >= 10 ? "font-medium text-red-600" : "text-muted"}>
            ({change >= 0 ? "+" : ""}{change.toFixed(0)}%)
          </span>
        </p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Weight over time">
        <polyline
          points={xy.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke="#ff6b3d"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {xy.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.5" fill="#ff6b3d" />)}
      </svg>
      <div className="flex justify-between text-xs text-muted">
        <span>{points[0].date}</span>
        <span>{points[points.length - 1].date}</span>
      </div>
      {Math.abs(change) >= 10 && (
        <p className="mt-2 text-xs text-red-700">A change of 10% or more is worth mentioning to a vet.</p>
      )}
    </div>
  );
}
