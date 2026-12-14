"use client";

// Shown if a page crashes, instead of a blank screen
export default function Error({ reset }) {
  return (
    <main className="flex min-h-[75vh] flex-col items-center justify-center text-center">
      <div className="mb-6 grid h-28 w-28 place-items-center rounded-[2rem] bg-blush text-6xl">😿</div>
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-muted">Please try again. If it keeps happening, check your internet connection.</p>
      <button onClick={() => reset()} className="mt-6 rounded-full bg-brand px-6 py-3 font-medium text-white">
        Try again
      </button>
    </main>
  );
}
