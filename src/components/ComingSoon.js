export default function ComingSoon({ title, phase, emoji }) {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <div className="mb-6 grid h-28 w-28 place-items-center rounded-[2rem] bg-lavender text-6xl">
        {emoji}
      </div>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-muted">Coming in Phase {phase} 🐾</p>
    </main>
  );
}