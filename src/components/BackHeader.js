import Link from "next/link";
import { ChevronLeft } from "lucide-react";

// Top bar with a round back button and a centred title (like the screenshot)
export default function BackHeader({ title, href = "/", right = null }) {
  return (
    <header className="mb-6 flex items-center justify-between">
      <Link href={href} className="grid h-11 w-11 place-items-center rounded-full bg-white" aria-label="Back">
        <ChevronLeft size={22} />
      </Link>
      <h1 className="text-lg font-medium">{title}</h1>
      <div className="h-11 w-11">{right}</div>
    </header>
  );
}