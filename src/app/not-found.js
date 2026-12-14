import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] flex-col items-center justify-center text-center">
      <div className="mb-6 grid h-28 w-28 place-items-center rounded-[2rem] bg-lavender text-6xl">🐾</div>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted">This page doesn&apos;t exist, or it belongs to someone else.</p>
      <Link href="/" className="mt-6 rounded-full bg-brand px-6 py-3 font-medium text-white">Go home</Link>
    </main>
  );
}
